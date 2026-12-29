// Critérios [auto] da SPEC-037 que dependem do banco (testar:completo): FUP anterior (RN37, RN38),
// período a partir dela (RN41) e comparação gravada com a análise. Modelo e Notion simulados.
import { randomBytes } from "node:crypto";
import type Anthropic from "@anthropic-ai/sdk";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ClienteModelo } from "../agentes/cliente";
import { gerarAnaliseNoCiclo } from "../ciclo/gerar-analise";
import { lerNotionNoCiclo } from "../ciclo/ler-notion";
import { buscarFupAnterior, buscarPacotesDasFups, db } from "../db";
import type { LeitorNotion } from "../notion/api";
import type { Pacote } from "../notion/pacote";
import type { Comparacao } from "./diferencas";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");
const Q4 = { inicio: "2026-10-01", fim: "2026-12-31" };

const pacote = (entregas: { nome: string; status: string }[]): Pacote & { lido_em: string } => ({
  versao: 2,
  periodo: { inicio: "2026-12-01", fim: "2026-12-16" },
  cabecalho: { key_results: ["KR"], foco: "Foco", prioridades: ["P"] },
  stakeholders: [],
  epicos: [],
  entregas: entregas.map(({ nome, status }) => ({
    nome,
    epico: null,
    status,
    prioridade: "Alta",
    prazo: "2026-12-30",
    replanejado_para: null,
    data_de_entrega: null,
    cards: [{ titulo: "Card", semana: "S3", mes: "Dezembro", editado_em: "2026-12-16T10:00:00Z", evolucao: "Feito", visao_de_futuro: "Falta" }],
  })),
  cards_sem_entrega: [],
  vazios: [],
  lido_em: "2026-12-16T12:00:00.000Z",
});

async function criarProjeto() {
  const { id } = await db.projeto.create({
    data: {
      nome: `Teste SPEC-037 ${novoId().slice(0, 6)}`,
      descricao: "Criado pelo teste automático; apagado ao final.",
      analista_responsavel: "Teste",
      trimestres: {
        create: [
          { ano: 2026, trimestre: "Q3", notion_page_id: novoId(), stakeholders_db_id: novoId(), roadmap_db_id: novoId(), evolucoes_db_id: novoId() },
          { ano: 2026, trimestre: "Q4", notion_page_id: novoId(), stakeholders_db_id: novoId(), roadmap_db_id: novoId(), evolucoes_db_id: novoId() },
        ],
      },
    },
    select: { id: true },
  });
  projetos.push(id);
  return id;
}

async function criarCiclo(data: string, status: "aberto" | "finalizado", ps: string[]) {
  const { id } = await db.cicloFUP.create({
    data: { data_referencia: new Date(`${data}T00:00:00Z`), status, projetos: { create: ps.map((projeto_id) => ({ projeto_id })) } },
    select: { id: true },
  });
  ciclos.push(id);
  return id;
}

async function analise(
  cicloId: string,
  projetoId: string,
  status: "rascunho" | "aprovada",
  aprovadaEm?: string,
  entregas = [{ nome: "A", status: "Em andamento" }],
  conteudo?: object,
) {
  const { id } = await db.analise.create({
    data: {
      ciclo_fup_id: cicloId,
      projeto_id: projetoId,
      periodo_inicio: new Date("2026-12-01T00:00:00Z"),
      periodo_fim: new Date("2026-12-16T00:00:00Z"),
      pacote: pacote(entregas),
      status,
      aprovada_em: aprovadaEm ? new Date(aprovadaEm) : null,
      ...(conteudo ? { conteudo } : {}),
    },
    select: { id: true },
  });
  return id;
}

/** Notion simulado mínimo (como na SPEC-019): tabelas vazias. */
const notion: LeitorNotion = async (caminho) => {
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
    content: [{ type: "text", text: JSON.stringify(json) }],
    stop_reason: "end_turn",
    usage: { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
  }) as unknown as Anthropic.Message;

/** SPEC-038: chamadas ao comparador e o que ele responde ("ok" ou cita entrega inventada). */
const comparador = { chamadas: [] as { data_referencia: string; diferencas: unknown }[], modo: "ok" as "ok" | "inventa" };
const modelo: ClienteModelo = {
  messages: {
    create: async (p) => {
      const entrada = JSON.parse(p.messages[0].content as string);
      if (p.model === "m-comparador") {
        comparador.chamadas.push({ data_referencia: entrada.data_referencia, diferencas: entrada.diferencas });
        const entrega = comparador.modo === "ok" ? "A" : "Entrega inventada";
        return resposta({ resumo: "Avançou.", avancos: [{ entrega, texto: "Entregue." }], pontos_de_atencao: [], novidades: [] });
      }
      if (p.model === "m-sinais")
        return resposta({ entrega: entrada.entrega.nome, feito: "Feito", falta: "", motivo_status: "", alertas: [], classificacao: "destaque", justificativa: "x" });
      if (p.model === "m-redator") {
        const nomes: string[] = entrada.sinais.map((s: { entrega: string }) => s.entrega);
        return resposta({
          destaques: nomes.map((n) => ({ entrega: n, titulo: "Avanço", descricao: "Texto" })),
          outras_entregas: [],
          proximos_passos: [],
          backlog: [],
          alertas: [],
        });
      }
      return resposta({ ajustes: [], pontos_de_melhoria: [], jogo_politico: [], pronta_para_enviar: true, resumo: "Boa." });
    },
  },
};
const AGORA = new Date("2026-12-20T13:00:00Z");

describe("FUP anterior e o que mudou (SPEC-037)", () => {
  beforeAll(() => {
    process.env.MODELO_AGENTE_SINAIS = "m-sinais";
    process.env.MODELO_AGENTE_REDATOR = "m-redator";
    process.env.MODELO_AGENTE_REVISOR = "m-revisor";
    process.env.MODELO_AGENTE_COMPARADOR = "m-comparador";
  });
  afterAll(async () => {
    await db.analise.deleteMany({ where: { projeto_id: { in: projetos } } });
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("FUP anterior: ignora ciclo aberto, pula ciclo finalizado sem o projeto, ignora outro trimestre e vale a data de referência mais recente", async () => {
    const p = await criarProjeto();
    const outro = await criarProjeto();
    const q3 = await criarCiclo("2026-09-20", "finalizado", [p]);
    await analise(q3, p, "aprovada", "2026-09-20T12:00:00Z");
    const antiga = await criarCiclo("2026-11-15", "finalizado", [p]);
    await analise(antiga, p, "aprovada", "2026-12-02T12:00:00Z"); // fechada depois, mas data de referência mais antiga
    const base = await criarCiclo("2026-12-01", "finalizado", [p]);
    const esperada = await analise(base, p, "aprovada", "2026-12-01T12:00:00Z");
    const semOProjeto = await criarCiclo("2026-12-05", "finalizado", [outro]);
    await analise(semOProjeto, outro, "aprovada", "2026-12-05T12:00:00Z");
    const aberto = await criarCiclo("2026-12-08", "aberto", [p]);
    await analise(aberto, p, "aprovada", "2026-12-08T12:00:00Z");
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);

    const f = await buscarFupAnterior(p, { id: atual, data_referencia: "2026-12-15" }, Q4);
    expect(f?.id).toBe(esperada);
    expect(f?.data_referencia).toBe("2026-12-01");

    // Primeiro ciclo do Q4 sem nada antes no trimestre: o Q3 não conta (RN38).
    const p2 = await criarProjeto();
    const q3b = await criarCiclo("2026-09-25", "finalizado", [p2]);
    await analise(q3b, p2, "aprovada", "2026-09-25T12:00:00Z");
    const atual2 = await criarCiclo("2026-10-10", "aberto", [p2]);
    expect(await buscarFupAnterior(p2, { id: atual2, data_referencia: "2026-10-10" }, Q4)).toBeNull();
  });

  it("período (RN41): com FUP anterior começa nela, mesmo com aprovação mais recente em ciclo aberto; sem ela, RN03", async () => {
    const p = await criarProjeto();
    const base = await criarCiclo("2026-12-01", "finalizado", [p]);
    await analise(base, p, "aprovada", "2026-12-01T15:00:00Z");
    const aberto = await criarCiclo("2026-12-08", "aberto", [p]);
    await analise(aberto, p, "aprovada", "2026-12-08T15:00:00Z");
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);
    expect((await lerNotionNoCiclo(atual, p, notion, AGORA)).ok).toBe(true);
    const [a] = await db.analise.findMany({ where: { ciclo_fup_id: atual, projeto_id: p } });
    expect(a.periodo_inicio.toISOString().slice(0, 10)).toBe("2026-12-01");

    // Sem FUP anterior (só aprovação em ciclo aberto): vale a RN03, da última aprovada.
    const p2 = await criarProjeto();
    const aberto2 = await criarCiclo("2026-12-08", "aberto", [p2]);
    await analise(aberto2, p2, "aprovada", "2026-12-08T15:00:00Z");
    const atual2 = await criarCiclo("2026-12-15", "aberto", [p2]);
    expect((await lerNotionNoCiclo(atual2, p2, notion, AGORA)).ok).toBe(true);
    const [b] = await db.analise.findMany({ where: { ciclo_fup_id: atual2, projeto_id: p2 } });
    expect(b.periodo_inicio.toISOString().slice(0, 10)).toBe("2026-12-08");
  });

  it("gerar: grava a FUP anterior e as diferenças; sem FUP anterior, marca primeira FUP; ler de novo limpa", async () => {
    const p = await criarProjeto();
    const base = await criarCiclo("2026-12-01", "finalizado", [p]);
    const anterior = await analise(base, p, "aprovada", "2026-12-01T15:00:00Z", [{ nome: "A", status: "Em andamento" }]);
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);
    await analise(atual, p, "rascunho", undefined, [{ nome: "A", status: "Entregue" }, { nome: "Nova", status: "Backlog" }]);
    expect((await gerarAnaliseNoCiclo(atual, p, { cliente: modelo, ler: notion, agora: AGORA })).ok).toBe(true);
    const [a] = await db.analise.findMany({ where: { ciclo_fup_id: atual, projeto_id: p } });
    expect(a.analise_anterior_id).toBe(anterior);
    const c = a.comparacao as unknown as Comparacao;
    expect(c.primeira_fup).toBe(false);
    expect(c.fup_anterior).toEqual({ analise_id: anterior, ciclo_fup_id: base, data_referencia: "2026-12-01" });
    expect(c.diferencas?.entregas_novas).toEqual(["Nova"]);
    expect(c.diferencas?.mudancas_de_status).toEqual([{ entrega: "A", de: "Em andamento", para: "Entregue" }]);
    expect(c.texto).toBeNull();

    // RN29: ler o Notion de novo substitui o rascunho e apaga a comparação antiga.
    expect((await lerNotionNoCiclo(atual, p, notion, AGORA)).ok).toBe(true);
    const [lido] = await db.analise.findMany({ where: { ciclo_fup_id: atual, projeto_id: p } });
    expect(lido.comparacao).toBeNull();
    expect(lido.analise_anterior_id).toBeNull();

    const p2 = await criarProjeto();
    const c2 = await criarCiclo("2026-12-15", "aberto", [p2]);
    await analise(c2, p2, "rascunho");
    expect((await gerarAnaliseNoCiclo(c2, p2, { cliente: modelo, ler: notion, agora: AGORA })).ok).toBe(true);
    const [b] = await db.analise.findMany({ where: { ciclo_fup_id: c2, projeto_id: p2 } });
    expect(b.analise_anterior_id).toBeNull();
    expect((b.comparacao as unknown as Comparacao).primeira_fup).toBe(true);
  });

  it("SPEC-038: com FUP anterior, o comparador recebe a data de referência e as diferenças e o texto é gravado; na primeira FUP não é chamado", async () => {
    const conteudoAnterior = { entregas: [], destaques: [], outras_entregas: [], proximos_passos: [], backlog: [], alertas: [] };
    const p = await criarProjeto();
    const base = await criarCiclo("2026-12-01", "finalizado", [p]);
    await analise(base, p, "aprovada", "2026-12-01T15:00:00Z", [{ nome: "A", status: "Em andamento" }], conteudoAnterior);
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);
    await analise(atual, p, "rascunho", undefined, [{ nome: "A", status: "Entregue" }]);
    comparador.chamadas = [];
    comparador.modo = "ok";
    const etapas: string[] = [];
    const r = await gerarAnaliseNoCiclo(atual, p, { cliente: modelo, ler: notion, agora: AGORA, aoEtapa: (e) => etapas.push(e) });
    expect(r.ok).toBe(true);
    expect(etapas.at(-1)).toBe("comparando");
    expect(comparador.chamadas).toHaveLength(1);
    expect(comparador.chamadas[0].data_referencia).toBe("2026-12-15");
    expect((comparador.chamadas[0].diferencas as { mudancas_de_status: unknown[] }).mudancas_de_status).toHaveLength(1);
    const [a] = await db.analise.findMany({ where: { ciclo_fup_id: atual, projeto_id: p } });
    const c = a.comparacao as unknown as Comparacao;
    expect(c.texto).toMatchObject({ resumo: "Avançou.", avancos: [{ entrega: "A", texto: "Entregue." }] });
    expect((a.revisao as { custo: { agentes: { agente: string }[] } }).custo.agentes.map((u) => u.agente)).toContain("comparador");

    const p2 = await criarProjeto();
    const c2 = await criarCiclo("2026-12-15", "aberto", [p2]);
    await analise(c2, p2, "rascunho");
    comparador.chamadas = [];
    expect((await gerarAnaliseNoCiclo(c2, p2, { cliente: modelo, ler: notion, agora: AGORA })).ok).toBe(true);
    expect(comparador.chamadas).toHaveLength(0);
  });

  it("SPEC-038: comparador cita entrega inexistente → a geração falha com mensagem clara e nada é gravado", async () => {
    const conteudoAnterior = { entregas: [], destaques: [], outras_entregas: [], proximos_passos: [], backlog: [], alertas: [] };
    const p = await criarProjeto();
    const base = await criarCiclo("2026-12-01", "finalizado", [p]);
    await analise(base, p, "aprovada", "2026-12-01T15:00:00Z", [{ nome: "A", status: "Em andamento" }], conteudoAnterior);
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);
    await analise(atual, p, "rascunho", undefined, [{ nome: "A", status: "Entregue" }]);
    comparador.chamadas = [];
    comparador.modo = "inventa";
    const r = await gerarAnaliseNoCiclo(atual, p, { cliente: modelo, ler: notion, agora: AGORA });
    comparador.modo = "ok";
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erro).toMatch(/comparador.*fora do formato/);
    expect(comparador.chamadas).toHaveLength(2); // 1 nova tentativa (D13)
    const [a] = await db.analise.findMany({ where: { ciclo_fup_id: atual, projeto_id: p } });
    expect(a.conteudo).toBeNull();
    expect(a.comparacao).toBeNull();
  });

  it("SPEC-044 (RN46): histórico traz todas as FUPs finalizadas do trimestre, da mais recente para a mais antiga, sem ciclo aberto nem outro trimestre", async () => {
    const p = await criarProjeto();
    for (const [data, status, nome] of [
      ["2026-09-20", "finalizado", "Q3"],
      ["2026-11-15", "finalizado", "FUP 1"],
      ["2026-12-01", "finalizado", "FUP 2"],
      ["2026-12-08", "aberto", "Aberta"],
    ] as const) {
      const c = await criarCiclo(data, status, [p]);
      await analise(c, p, "aprovada", `${data}T12:00:00Z`, [{ nome, status: "Entregue" }]);
    }
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);
    const pacotes = (await buscarPacotesDasFups(p, { id: atual, data_referencia: "2026-12-15" }, Q4)) as unknown as Pacote[];
    expect(pacotes.map((x) => x.entregas[0].nome)).toEqual(["FUP 2", "FUP 1"]);
  });

  it("SPEC-045 (RN48): comunicada na FUP 1, ausente da FUP 2 e reaberta agora → vai ao comparador e o alerta é gravado, mesmo sem o texto do agente", async () => {
    const vazio = { entregas: [], destaques: [], outras_entregas: [], proximos_passos: [], backlog: [], alertas: [] };
    const p = await criarProjeto();
    const fup1 = await criarCiclo("2026-11-15", "finalizado", [p]);
    await analise(fup1, p, "aprovada", "2026-11-15T15:00:00Z", [{ nome: "Painel", status: "Entregue" }], vazio);
    const fup2 = await criarCiclo("2026-12-01", "finalizado", [p]);
    await analise(fup2, p, "aprovada", "2026-12-01T15:00:00Z", [{ nome: "A", status: "Em andamento" }], vazio);
    const atual = await criarCiclo("2026-12-15", "aberto", [p]);
    await analise(atual, p, "rascunho", undefined, [{ nome: "A", status: "Entregue" }, { nome: "Painel", status: "Em andamento" }]);
    comparador.chamadas = [];
    comparador.modo = "ok";
    expect((await gerarAnaliseNoCiclo(atual, p, { cliente: modelo, ler: notion, agora: AGORA })).ok).toBe(true);
    expect(comparador.chamadas[0].diferencas).toMatchObject({
      entregas_novas: [],
      entregas_ja_comunicadas: [],
      entregas_reabertas: [{ entrega: "Painel", status_atual: "Em andamento" }],
    });
    const [a] = await db.analise.findMany({ where: { ciclo_fup_id: atual, projeto_id: p } });
    expect((a.comparacao as unknown as Comparacao).texto).toMatchObject({
      pontos_de_atencao: [{ tipo: "entrega_reaberta", entrega: "Painel", texto: "Já comunicada como Entregue; status atual: Em andamento." }],
    });
  });
});
