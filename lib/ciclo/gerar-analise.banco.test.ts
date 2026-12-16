// Critérios [auto] da SPEC-023 que dependem do banco (testar:completo). Modelo e Notion simulados.
import { randomBytes } from "node:crypto";
import type Anthropic from "@anthropic-ai/sdk";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ClienteModelo } from "../agentes/cliente";
import { buscarCiclo, db } from "../db";
import type { LeitorNotion } from "../notion/api";
import type { Pacote } from "../notion/pacote";
import { pendentesDeGeracao, statusDoProjeto } from "./ciclo";
import { ERRO_APROVADA, ERRO_SEM_PACOTE, gerarAnaliseNoCiclo, type EtapaGeracao } from "./gerar-analise";
import { ERRO_CICLO_FINALIZADO } from "./ler-notion";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");
const AGORA = new Date("2026-12-12T13:00:00Z");

const pacote = (entregas: string[]): Pacote & { lido_em: string } => ({
  versao: 2,
  periodo: { inicio: "2026-12-07", fim: "2026-12-12" },
  cabecalho: { key_results: ["KR"], foco: "Foco", prioridades: ["P"] },
  stakeholders: [],
  epicos: [{ nome: "Chat", prazo_inicio: null, prazo_fim: null, prioridade: null, replanejamento: null, data_de_entrega: null, no_backlog: true }],
  entregas: entregas.map((nome) => ({
    nome,
    epico: null,
    status: "Em andamento",
    prioridade: "Alta",
    prazo: "2026-12-20",
    replanejado_para: null,
    data_de_entrega: null,
    cards: [{ titulo: "Card", semana: "S2", mes: "Dezembro", editado_em: "2026-12-10T10:00:00Z", evolucao: "Feito", visao_de_futuro: "Falta" }],
  })),
  cards_sem_entrega: [],
  vazios: [],
  lido_em: "2026-12-12T12:00:00.000Z",
});

/** Notion simulado mínimo (como na SPEC-019): tabelas vazias. */
let leiturasNotion = 0;
const notion: LeitorNotion = async (caminho) => {
  leiturasNotion++;
  if (caminho.startsWith("/blocks/")) return { status: 200, corpo: { results: [] } };
  const tabela = /^\/databases\/(.+)$/.exec(caminho)?.[1];
  if (tabela) return { status: 200, corpo: { data_sources: [{ id: `fonte-${tabela}` }] } };
  if (caminho.endsWith("/query")) return { status: 200, corpo: { results: [] } };
  if (caminho.startsWith("/data_sources/"))
    return { status: 200, corpo: { properties: { Entrega: { type: "relation", relation: { data_source_id: "fonte-entregas" } } } } };
  return { status: 404, corpo: {} };
};

const resposta = (json: unknown): Anthropic.Message =>
  ({
    content: [{ type: "text", text: typeof json === "string" ? json : JSON.stringify(json) }],
    stop_reason: "end_turn",
    usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 10, cache_creation_input_tokens: 0 },
  }) as unknown as Anthropic.Message;

/** Modelo simulado: responde por agente; a entrega "Quebra" faz o agente de sinais responder fora do formato. */
const modelo: ClienteModelo = {
  messages: {
    create: async (p) => {
      const entrada = JSON.parse(p.messages[0].content as string);
      if (p.model === "m-sinais") {
        if (entrada.entrega.nome === "Quebra") return resposta("fora do formato");
        return resposta({ entrega: entrada.entrega.nome, feito: "Feito", falta: "Falta", motivo_status: "", alertas: [], classificacao: "destaque", justificativa: "Relevante" });
      }
      if (p.model === "m-redator") {
        const nomes: string[] = entrada.sinais.map((s: { entrega: string }) => s.entrega);
        return resposta({
          destaques: nomes.map((n) => ({ entrega: n, titulo: `Avanço ${n}`, descricao: "Texto" })),
          outras_entregas: [],
          proximos_passos: nomes.map((n) => ({ entrega: n, titulo: "Próximo", descricao: "Texto" })),
          backlog: entrada.backlog.map((e: string) => ({ epico: e, descricao: "Descrição" })),
          alertas: [],
        });
      }
      return resposta({ ajustes: [], pontos_de_melhoria: [], jogo_politico: [], pronta_para_enviar: true, resumo: "Boa." });
    },
  },
};

async function criarProjeto() {
  const { id } = await db.projeto.create({
    data: {
      nome: `Teste SPEC-023 ${novoId().slice(0, 6)}`,
      descricao: "Criado pelo teste automático; apagado ao final.",
      analista_responsavel: "Teste",
      trimestres: {
        create: { ano: 2026, trimestre: "Q4", notion_page_id: novoId(), stakeholders_db_id: novoId(), roadmap_db_id: novoId(), evolucoes_db_id: novoId() },
      },
    },
    select: { id: true },
  });
  projetos.push(id);
  return id;
}

async function criarCiclo(ps: string[], status: "aberto" | "finalizado" = "aberto") {
  const { id } = await db.cicloFUP.create({
    data: { data_referencia: new Date("2026-12-10T00:00:00Z"), status, projetos: { create: ps.map((projeto_id) => ({ projeto_id })) } },
    select: { id: true },
  });
  ciclos.push(id);
  return id;
}

async function guardarPacote(cicloId: string, projetoId: string, entregas: string[], extra: object = {}) {
  await db.analise.create({
    data: {
      ciclo_fup_id: cicloId,
      projeto_id: projetoId,
      periodo_inicio: new Date("2026-12-07T00:00:00Z"),
      periodo_fim: new Date("2026-12-12T00:00:00Z"),
      pacote: pacote(entregas),
      status: "rascunho",
      ...extra,
    },
  });
}

const analisesDe = (cicloId: string, projetoId: string) => db.analise.findMany({ where: { ciclo_fup_id: cicloId, projeto_id: projetoId } });
const opcoes = { cliente: modelo, ler: notion, agora: AGORA };

describe("gerar a análise no ciclo (SPEC-023)", () => {
  beforeAll(() => {
    process.env.MODELO_AGENTE_SINAIS = "m-sinais";
    process.env.MODELO_AGENTE_REDATOR = "m-redator";
    process.env.MODELO_AGENTE_REVISOR = "m-revisor";
  });
  afterAll(async () => {
    await db.analise.deleteMany({ where: { projeto_id: { in: projetos } } });
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("rascunho só com o pacote: ganha conteudo e revisao (com custo) e vira Para revisar", async () => {
    const p = await criarProjeto();
    const c = await criarCiclo([p]);
    await guardarPacote(c, p, ["Entrega A", "Entrega B"]);
    const etapas: EtapaGeracao[] = [];
    const r = await gerarAnaliseNoCiclo(c, p, { ...opcoes, aoEtapa: (e) => etapas.push(e) });
    expect(r.ok).toBe(true);
    expect(etapas).toEqual(["montando", "sinais", "escrevendo", "revisando"]);
    const [a, ...resto] = await analisesDe(c, p);
    expect(resto).toHaveLength(0);
    expect((a.conteudo as { destaques: unknown[] }).destaques).toHaveLength(2);
    expect(a.versao_formato).toBe(2);
    const revisao = a.revisao as { pronta_para_enviar: boolean; custo: { agentes: unknown[]; tokens: { entrada: number }; etapas: unknown[] } };
    expect(revisao.pronta_para_enviar).toBe(true);
    expect(revisao.custo.agentes).toHaveLength(4); // 2 sinais + redator + revisor
    expect(revisao.custo.tokens.entrada).toBe(400);
    expect(revisao.custo.etapas).toHaveLength(4);
    expect(statusDoProjeto([a])).toBe("revisar");
  });

  it("rascunho já gerado: gerar de novo pelo botão do projeto substitui e continua 1 Análise", async () => {
    const p = await criarProjeto();
    const c = await criarCiclo([p]);
    await guardarPacote(c, p, ["Entrega A"], { conteudo: { antigo: true }, revisao: { antigo: true } });
    const r = await gerarAnaliseNoCiclo(c, p, opcoes);
    expect(r.ok).toBe(true);
    const as = await analisesDe(c, p);
    expect(as).toHaveLength(1);
    expect(as[0].conteudo).not.toHaveProperty("antigo");
    expect(as[0].revisao).not.toHaveProperty("antigo");
  });

  it("Gerar todas: só os projetos sem análise gerada; gerado e aprovado ficam iguais (RN31)", async () => {
    const [gerado, aprovado, semTexto, semNada] = [await criarProjeto(), await criarProjeto(), await criarProjeto(), await criarProjeto()];
    const c = await criarCiclo([gerado, aprovado, semTexto, semNada]);
    await guardarPacote(c, gerado, ["Entrega A"], { conteudo: { manter: true } });
    await guardarPacote(c, aprovado, ["Entrega A"], { conteudo: { manter: true }, status: "aprovada", aprovada_em: AGORA });
    await guardarPacote(c, semTexto, ["Entrega A"]);
    const ciclo = (await buscarCiclo(c))!;
    const naTela = ciclo.projetos.map((p) => ({ id: p.id, status: statusDoProjeto(p.analises) }));
    const pendentes = pendentesDeGeracao(naTela).map((p) => p.id);
    expect(pendentes.sort()).toEqual([semTexto, semNada].sort());
    const rs = await Promise.all(pendentes.map((id) => gerarAnaliseNoCiclo(c, id, { ...opcoes, lerSeFaltar: true })));
    expect(rs.every((r) => r.ok)).toBe(true);
    expect((await analisesDe(c, gerado))[0].conteudo).toEqual({ manter: true });
    expect((await analisesDe(c, aprovado))[0].conteudo).toEqual({ manter: true });
    expect((await analisesDe(c, semTexto))[0].conteudo).not.toBeNull();
    expect((await analisesDe(c, semNada))[0].conteudo).not.toBeNull();
  });

  it("Gerar todas: sem o Notion lido, lê antes; com o Notion lido, usa o pacote guardado", async () => {
    const [semLeitura, comLeitura] = [await criarProjeto(), await criarProjeto()];
    const c = await criarCiclo([semLeitura, comLeitura]);
    await guardarPacote(c, comLeitura, ["Entrega A"]);
    const etapas: Record<string, EtapaGeracao[]> = { [semLeitura]: [], [comLeitura]: [] };
    leiturasNotion = 0;
    await gerarAnaliseNoCiclo(c, comLeitura, { ...opcoes, lerSeFaltar: true, aoEtapa: (e) => etapas[comLeitura].push(e) });
    expect(leiturasNotion).toBe(0);
    expect(etapas[comLeitura][0]).toBe("montando");
    const r = await gerarAnaliseNoCiclo(c, semLeitura, { ...opcoes, lerSeFaltar: true, aoEtapa: (e) => etapas[semLeitura].push(e) });
    expect(r.ok).toBe(true);
    expect(leiturasNotion).toBeGreaterThan(0);
    expect(etapas[semLeitura][0]).toBe("lendo-notion");
    const [a] = await analisesDe(c, semLeitura);
    expect((a.pacote as { lido_em: string }).lido_em).toBe(AGORA.toISOString());
    expect(a.conteudo).not.toBeNull();
  });

  it("falha de um agente em um projeto: nada muda nele, aviso, e os outros são gerados", async () => {
    const [ruim, bom] = [await criarProjeto(), await criarProjeto()];
    const c = await criarCiclo([ruim, bom]);
    await guardarPacote(c, ruim, ["Quebra"]);
    await guardarPacote(c, bom, ["Entrega A"]);
    const [rRuim, rBom] = await Promise.all([ruim, bom].map((id) => gerarAnaliseNoCiclo(c, id, { ...opcoes, lerSeFaltar: true })));
    expect(rRuim).toEqual({ ok: false, erro: expect.stringMatching(/fora do formato duas vezes/) });
    expect(rBom.ok).toBe(true);
    const [a] = await analisesDe(c, ruim);
    expect(a.conteudo).toBeNull();
    expect(a.revisao).toBeNull();
  });

  it("botão do projeto: sem pacote, ciclo finalizado ou análise aprovada não grava nada", async () => {
    const semPacote = await criarProjeto();
    const c1 = await criarCiclo([semPacote]);
    expect(await gerarAnaliseNoCiclo(c1, semPacote, opcoes)).toEqual({ ok: false, erro: ERRO_SEM_PACOTE });
    expect(await analisesDe(c1, semPacote)).toHaveLength(0);

    const fin = await criarProjeto();
    const c2 = await criarCiclo([fin], "finalizado");
    await guardarPacote(c2, fin, ["Entrega A"]);
    expect(await gerarAnaliseNoCiclo(c2, fin, opcoes)).toEqual({ ok: false, erro: ERRO_CICLO_FINALIZADO });
    expect((await analisesDe(c2, fin))[0].conteudo).toBeNull();

    const apr = await criarProjeto();
    const c3 = await criarCiclo([apr]);
    await guardarPacote(c3, apr, ["Entrega A"], { status: "aprovada", aprovada_em: AGORA, conteudo: { manter: true } });
    expect(await gerarAnaliseNoCiclo(c3, apr, opcoes)).toEqual({ ok: false, erro: ERRO_APROVADA });
    expect((await analisesDe(c3, apr))[0].conteudo).toEqual({ manter: true });
  });

  it("SPEC-036 (RN40): sinais e revisor recebem a data de referência do ciclo, não o dia da geração", async () => {
    const p = await criarProjeto();
    const { id: c } = await db.cicloFUP.create({
      data: { data_referencia: new Date("2026-12-15T00:00:00Z"), status: "aberto", projetos: { create: [{ projeto_id: p }] } },
      select: { id: true },
    });
    ciclos.push(c);
    await guardarPacote(c, p, ["Pagamento"]);
    const datas: Record<string, string[]> = {};
    const espiao: ClienteModelo = {
      messages: {
        create: async (params) => {
          const entrada = JSON.parse(params.messages[0].content as string);
          if ("data_referencia" in entrada) (datas[params.model] ??= []).push(entrada.data_referencia);
          return modelo.messages.create(params);
        },
      },
    };
    const r = await gerarAnaliseNoCiclo(c, p, { cliente: espiao, ler: notion, agora: new Date("2026-12-20T13:00:00Z") });
    expect(r.ok).toBe(true);
    expect(datas["m-sinais"]).toEqual(["2026-12-15"]);
    expect(datas["m-revisor"]).toEqual(["2026-12-15"]);
  });
});
