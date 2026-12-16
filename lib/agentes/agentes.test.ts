// Critérios [auto] da SPEC-021, sem internet: modelo simulado.
import type Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { EntregaDoPacote, Pacote } from "../notion/pacote";
import { ErroAgente, type ClienteModelo } from "./cliente";
import { escreverAnalise } from "./escrever-analise";

const entrega = (nome: string): EntregaDoPacote => ({
  nome,
  epico: "Motor",
  status: "Em andamento",
  prioridade: "Alta",
  prazo: "2026-12-20",
  replanejado_para: null,
  data_de_entrega: null,
  cards: [{ titulo: `Card ${nome}`, semana: "S2", mes: "Dezembro", editado_em: "2026-12-10T10:00:00Z", evolucao: "Feito X", visao_de_futuro: "Falta Y" }],
});
const pacote = (n: number): Pacote => ({
  versao: 2,
  periodo: { inicio: "2026-12-07", fim: "2026-12-12" },
  cabecalho: { key_results: ["KR"], foco: "Foco", prioridades: ["P"] },
  stakeholders: [],
  epicos: [],
  entregas: Array.from({ length: n }, (_, i) => entrega(`Entrega ${i + 1}`)),
  cards_sem_entrega: [],
  vazios: [],
});
const estruturado = (p: Pacote): ConteudoAnaliseV2 => ({
  cabecalho: { projeto: "Antifraude", atualizado_em: "12/12/2026", analista: "Bia", krs: ["KR"], foco: "Foco", prioridades: ["P"], stakeholders: [], meses: ["Outubro", "Novembro", "Dezembro"] },
  roadmap: { inicio: "2026-10-01", fim: "2026-12-31", hoje: 0.8, barras: [], sem_prazo: [] },
  entregas: p.entregas.map((e) => ({ entrega: e.nome, prioridade: "Alta", status: "Em andamento", prazo: "20/12/2026", replanejamento: "", data_entrega: "" })),
  backlog: [{ epico: "Chat", descricao: "" }],
  destaques: [],
  outras_entregas: [],
  proximos_passos: [],
  links: [],
  alertas: [],
  vazios: [],
});

const resposta = (json: unknown, stop: Anthropic.Message["stop_reason"] = "end_turn"): Anthropic.Message =>
  ({
    content: [{ type: "text", text: typeof json === "string" ? json : JSON.stringify(json) }],
    stop_reason: stop,
    usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
  }) as unknown as Anthropic.Message;

const sinaisOk = (nome: string) => ({
  entrega: nome,
  feito: "Feito X",
  falta: "Falta Y",
  motivo_status: "",
  alertas: [],
  classificacao: "destaque",
  justificativa: "Impacto estratégico",
});
const redatorOk = (nomes: string[]) => ({
  destaques: [{ entrega: nomes[0], titulo: "Avanço", descricao: "Texto" }],
  outras_entregas: nomes.slice(1).map((n) => ({ entrega: n, texto: n })),
  proximos_passos: [{ entrega: nomes[0], titulo: "Próximo", descricao: "Texto" }],
  backlog: [{ epico: "Chat", descricao: "Atendimento no app" }],
  alertas: [{ entrega: null, texto: "Sem alertas graves" }],
});

/** Modelo simulado: registra cada chamada e responde conforme o agente (pelo modelo usado). */
function simulado(responder: (p: Anthropic.MessageCreateParamsNonStreaming, n: number) => Anthropic.Message) {
  const chamadas: Anthropic.MessageCreateParamsNonStreaming[] = [];
  const cliente: ClienteModelo = {
    messages: {
      create: async (p) => {
        chamadas.push(p);
        return responder(p, chamadas.length);
      },
    },
  };
  return { cliente, chamadas };
}

const ambiente = { ...process.env };
beforeEach(() => {
  process.env.MODELO_AGENTE_SINAIS = "modelo-sinais";
  process.env.MODELO_AGENTE_REDATOR = "modelo-redator";
});
afterEach(() => {
  process.env = { ...ambiente };
});

describe("SPEC-021: agentes de sinais e redator", () => {
  it("5 entregas: sinais 5 vezes e redator 1 vez, cada um com o seu modelo", async () => {
    const p = pacote(5);
    const nomes = p.entregas.map((e) => e.nome);
    const { cliente, chamadas } = simulado((req) =>
      req.model === "modelo-sinais"
        ? resposta(sinaisOk(JSON.parse(req.messages[0].content as string).entrega.nome))
        : resposta(redatorOk(nomes)),
    );
    const r = await escreverAnalise(p, estruturado(p), "2026-12-12", cliente);
    expect(chamadas.filter((c) => c.model === "modelo-sinais")).toHaveLength(5);
    expect(chamadas.filter((c) => c.model === "modelo-redator")).toHaveLength(1);
    expect(r.conteudo.destaques).toEqual([{ entrega: "Entrega 1", titulo: "Avanço", descricao: "Texto" }]);
    expect(r.conteudo.backlog).toEqual([{ epico: "Chat", descricao: "Atendimento no app" }]);
    expect(r.conteudo.alertas).toHaveLength(1);
    expect(r.uso).toHaveLength(6);
  });

  it("saída fora do formato: 1 nova tentativa e, persistindo, erro claro", async () => {
    const p = pacote(1);
    const { cliente, chamadas } = simulado(() => resposta("isto não é JSON"));
    await expect(escreverAnalise(p, estruturado(p), "2026-12-12", cliente)).rejects.toThrow(
      /agente sinais respondeu fora do formato duas vezes/,
    );
    expect(chamadas).toHaveLength(2);

    // Na segunda tentativa dá certo: segue normalmente.
    const nomes = p.entregas.map((e) => e.nome);
    const s2 = simulado((req, n) =>
      req.model === "modelo-sinais"
        ? n === 1
          ? resposta("{quebrado")
          : resposta(sinaisOk(nomes[0]))
        : resposta(redatorOk(nomes)),
    );
    const r = await escreverAnalise(p, estruturado(p), "2026-12-12", s2.cliente);
    expect(r.uso[0].tentativas).toBe(2);
  });

  it("redator cita entrega que não está no pacote: recusada (RN01)", async () => {
    const p = pacote(2);
    const { cliente } = simulado((req) =>
      req.model === "modelo-sinais"
        ? resposta(sinaisOk(JSON.parse(req.messages[0].content as string).entrega.nome))
        : resposta(redatorOk(["Entrega inventada", "Entrega 2"])),
    );
    const erro = await escreverAnalise(p, estruturado(p), "2026-12-12", cliente).catch((e) => e);
    expect(erro).toBeInstanceOf(ErroAgente);
    expect(String(erro.message)).toMatch(/Entrega inventada/);
  });

  it("texto fixo em cache e entrada como JSON enxuto, sem página bruta", async () => {
    const p = pacote(1);
    const nomes = p.entregas.map((e) => e.nome);
    const { cliente, chamadas } = simulado((req) =>
      req.model === "modelo-sinais" ? resposta(sinaisOk(nomes[0])) : resposta(redatorOk(nomes)),
    );
    await escreverAnalise(p, estruturado(p), "2026-12-12", cliente);
    for (const c of chamadas) {
      const sistema = c.system as Anthropic.TextBlockParam[];
      expect(sistema[0].cache_control).toEqual({ type: "ephemeral" });
      expect(sistema[0].text.length).toBeGreaterThan(500);
      expect(c.output_config?.format?.type).toBe("json_schema");
      const entrada = JSON.parse(c.messages[0].content as string);
      expect(entrada).not.toHaveProperty("pacote");
      expect(JSON.stringify(entrada)).not.toMatch(/notion\.so|has_children|rich_text/);
    }
    const sinais = JSON.parse(chamadas[0].messages[0].content as string);
    expect(Object.keys(sinais)).toEqual(["data_referencia", "periodo", "entrega", "cards"]);
    expect(sinais.data_referencia).toBe("2026-12-12"); // RN40 (SPEC-036)
  });

  it("modelo sem variável de ambiente: erro de configuração claro", async () => {
    delete process.env.MODELO_AGENTE_SINAIS;
    const p = pacote(1);
    const { cliente } = simulado(() => resposta({}));
    await expect(escreverAnalise(p, estruturado(p), "2026-12-12", cliente)).rejects.toThrow(/MODELO_AGENTE_SINAIS/);
  });
});

describe("SPEC-033: redator respeita os limites do Canva (RN36)", () => {
  const nomes = ["Entrega 1", "Entrega 2"];
  const longa = "y".repeat(200);
  const comDescricao = (d: string) => ({ ...redatorOk(nomes), destaques: [{ entrega: "Entrega 1", titulo: "Avanço", descricao: d }] });
  const redator = (chamadas: Anthropic.MessageCreateParamsNonStreaming[]) => chamadas.filter((c) => c.model === "modelo-redator");

  it("dentro do limite: nenhuma chamada extra ao redator e os limites vão na entrada", async () => {
    const { cliente, chamadas } = simulado((req) =>
      req.model === "modelo-sinais" ? resposta(sinaisOk(JSON.parse(req.messages[0].content as string).entrega.nome)) : resposta(redatorOk(nomes)),
    );
    await escreverAnalise(pacote(2), estruturado(pacote(2)), "2026-12-12", cliente);
    expect(redator(chamadas)).toHaveLength(1);
    expect(JSON.parse(redator(chamadas)[0].messages[0].content as string).limites.destaques.descricao).toBe(140);
  });

  it("acima do limite e a reescrita cabe: salva o texto novo e só aquele item muda", async () => {
    let vez = 0;
    const { cliente, chamadas } = simulado((req) => {
      if (req.model === "modelo-sinais") return resposta(sinaisOk(JSON.parse(req.messages[0].content as string).entrega.nome));
      vez++;
      // Na reescrita, o redator devolve também outro texto em "outras entregas", que não deve ser usado.
      return resposta(vez === 1 ? comDescricao(longa) : { ...comDescricao("Curta"), outras_entregas: [{ entrega: "Entrega 2", texto: "MUDOU" }] });
    });
    const r = await escreverAnalise(pacote(2), estruturado(pacote(2)), "2026-12-12", cliente);
    expect(redator(chamadas)).toHaveLength(2);
    const pedido = JSON.parse(redator(chamadas)[1].messages[0].content as string);
    expect(pedido.reescrever).toEqual([{ bloco: "destaques", item: 0, campo: "descricao", limite: 140 }]);
    expect(r.conteudo.destaques[0].descricao).toBe("Curta");
    expect(r.conteudo.outras_entregas).toEqual(["Entrega 2"]);
  });

  it("continua acima depois da reescrita: falha com campo, item e tamanho", async () => {
    const { cliente } = simulado((req) =>
      req.model === "modelo-sinais" ? resposta(sinaisOk(JSON.parse(req.messages[0].content as string).entrega.nome)) : resposta(comDescricao(longa)),
    );
    await expect(escreverAnalise(pacote(2), estruturado(pacote(2)), "2026-12-12", cliente)).rejects.toThrow(
      "Destaque 1, descrição: 200 de 140 caracteres",
    );
  });
});

