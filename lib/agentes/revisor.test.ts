// Critérios [auto] da SPEC-022, sem internet: modelo simulado.
import type Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Pacote } from "../notion/pacote";
import type { ClienteModelo } from "./cliente";
import { conferirAnalise } from "./conferir";
import { revisarAnalise } from "./revisar-analise";

const pacote: Pacote = {
  versao: 2,
  periodo: { inicio: "2026-12-07", fim: "2026-12-12" },
  cabecalho: { key_results: ["KR"], foco: "Foco", prioridades: ["P"] },
  stakeholders: [{ papel: "Sponsor", nome: "Ana" }],
  epicos: [],
  entregas: [
    { nome: "Motor", epico: "Antifraude", status: "Em andamento", prioridade: "Alta", prazo: "2026-12-20", replanejado_para: null, data_de_entrega: null, cards: [] },
  ],
  cards_sem_entrega: [],
  vazios: [],
} as unknown as Pacote;

const analise = (mudar: Partial<ConteudoAnaliseV2> = {}): ConteudoAnaliseV2 =>
  ({
    cabecalho: { projeto: "Antifraude", atualizado_em: "12/12/2026", analista: "Bia", krs: ["KR"], foco: "Foco", prioridades: ["P"], stakeholders: [], meses: [] },
    roadmap: { inicio: "2026-10-01", fim: "2026-12-31", hoje: 0.8, barras: [], sem_prazo: [] },
    entregas: [],
    backlog: [{ epico: "Chat", descricao: "Atendimento no app" }],
    destaques: [{ entrega: "Motor", titulo: "Motor no ar", descricao: "Texto" }],
    outras_entregas: ["Painel"],
    proximos_passos: [{ entrega: "Motor", titulo: "Medir", descricao: "Texto" }],
    links: [],
    alertas: [],
    vazios: [],
    ...mudar,
  }) as ConteudoAnaliseV2;

const revisaoOk = {
  ajustes: [{ criticidade: "media", onde: "destaques[1]", problema: "Tarefa", sugestao: "Reescrever" }],
  pontos_de_melhoria: ["Citar o impacto"],
  jogo_politico: ["Atraso sem explicação"],
  pronta_para_enviar: true,
  resumo: "Boa, com ajustes.",
};

const resposta = (json: unknown): Anthropic.Message =>
  ({
    content: [{ type: "text", text: typeof json === "string" ? json : JSON.stringify(json) }],
    stop_reason: "end_turn",
    usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
  }) as unknown as Anthropic.Message;

function simulado(responder: (n: number) => Anthropic.Message) {
  const chamadas: Anthropic.MessageCreateParamsNonStreaming[] = [];
  const cliente: ClienteModelo = {
    messages: { create: async (p) => (chamadas.push(p), responder(chamadas.length)) },
  };
  return { cliente, chamadas };
}

const ambiente = { ...process.env };
beforeEach(() => {
  process.env.MODELO_AGENTE_REVISOR = "modelo-revisor";
});
afterEach(() => {
  process.env = { ...ambiente };
});

describe("SPEC-022: agente revisor e conferência", () => {
  it("devolve ajustes com criticidade, pontos de exposição e pronta para enviar", async () => {
    const { cliente, chamadas } = simulado(() => resposta(revisaoOk));
    const r = await revisarAnalise(analise(), pacote, "2026-12-12", cliente);
    expect(r.ajustes[0].criticidade).toBe("media");
    expect(r.jogo_politico).toEqual(["Atraso sem explicação"]);
    expect(r.pronta_para_enviar).toBe(true);
    expect(chamadas[0].model).toBe("modelo-revisor");
    expect(chamadas[0].output_config?.effort).toBe("high");
    const sistema = chamadas[0].system as Anthropic.TextBlockParam[];
    expect(sistema[0].cache_control).toEqual({ type: "ephemeral" });
    expect(sistema[0].text).toMatch(/kb-revisao-da-fup/);
    const entrada = JSON.parse(chamadas[0].messages[0].content as string);
    expect(Object.keys(entrada)).toEqual(["analise", "pacote", "data_referencia"]);
    expect(entrada.data_referencia).toBe("2026-12-12"); // RN40 (SPEC-036)
    expect(entrada.pacote).not.toHaveProperty("stakeholders");
  });

  it("citação sem fonte: marcada e pronta para enviar = não, mesmo com o revisor dizendo sim", async () => {
    const a = analise({ destaques: [{ entrega: "Entrega inventada", titulo: "X", descricao: "Y" }] });
    const { cliente } = simulado(() => resposta(revisaoOk));
    const r = await revisarAnalise(a, pacote, "2026-12-12", cliente);
    expect(r.conferencia.citacoes_sem_fonte).toEqual([{ onde: "destaques[1]", entrega: "Entrega inventada" }]);
    expect(r.pronta_segundo_revisor).toBe(true);
    expect(r.pronta_para_enviar).toBe(false);
  });

  it("seção vazia aparece marcada", () => {
    const c = conferirAnalise(analise({ proximos_passos: [], backlog: [{ epico: "Chat", descricao: " " }] }), pacote);
    expect(c.secoes_vazias).toEqual(["Próximos passos", 'Backlog: descrição de "Chat"']);
    expect(conferirAnalise(analise(), pacote)).toEqual({ citacoes_sem_fonte: [], secoes_vazias: [] });
  });

  it("saída fora do formato: 1 nova tentativa e, persistindo, erro claro", async () => {
    const { cliente, chamadas } = simulado(() => resposta({ ajustes: "nenhum" }));
    await expect(revisarAnalise(analise(), pacote, "2026-12-12", cliente)).rejects.toThrow(
      /agente revisor respondeu fora do formato duas vezes/,
    );
    expect(chamadas).toHaveLength(2);
    const s2 = simulado((n) => (n === 1 ? resposta("{quebrado") : resposta(revisaoOk)));
    const r = await revisarAnalise(analise(), pacote, "2026-12-12", s2.cliente);
    expect(r.uso[0].tentativas).toBe(2);
  });

  it("revisor sem ajustes: lista vazia e pronta para enviar = sim", async () => {
    const { cliente } = simulado(() => resposta({ ...revisaoOk, ajustes: [], pronta_para_enviar: true }));
    const r = await revisarAnalise(analise(), pacote, "2026-12-12", cliente);
    expect(r.ajustes).toEqual([]);
    expect(r.pronta_para_enviar).toBe(true);
  });
});
