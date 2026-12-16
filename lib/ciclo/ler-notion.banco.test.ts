// Critérios [auto] da SPEC-019 que dependem do banco (testar:completo, branch development). Notion simulado.
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { buscarCiclo, db } from "../db";
import { ErroConexaoNotion, type LeitorNotion } from "../notion/api";
import { ERRO_CONEXAO } from "../notion/conferir-trimestre";
import { podeFecharCiclo, statusDoProjeto } from "./ciclo";
import { ERRO_CICLO_FINALIZADO, ERRO_JA_APROVADA, lerNotionNoCiclo, mensagemSemTrimestre, type PacoteGuardado } from "./ler-notion";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");
const SABADO = new Date("2026-12-12T13:00:00Z"); // 12/12/2026, 10h em Brasília

/** Notion simulado mínimo: sem Direcionadores e tabelas vazias (3 vazios no cabeçalho). */
const notion: LeitorNotion = async (caminho) => {
  if (caminho.startsWith("/blocks/")) return { status: 200, corpo: { results: [] } };
  const tabela = /^\/databases\/(.+)$/.exec(caminho)?.[1];
  if (tabela) return { status: 200, corpo: { data_sources: [{ id: `fonte-${tabela}` }] } };
  if (caminho.endsWith("/query")) return { status: 200, corpo: { results: [] } };
  if (caminho.startsWith("/data_sources/"))
    return {
      status: 200,
      corpo: { properties: { Entrega: { type: "relation", relation: { data_source_id: "fonte-entregas" } } } },
    };
  return { status: 404, corpo: {} };
};
const foraDoAr: LeitorNotion = async () => {
  throw new ErroConexaoNotion("O Notion não respondeu agora.");
};

async function criarProjeto(comTrimestre = true) {
  const { id } = await db.projeto.create({
    data: {
      nome: `Teste SPEC-019 ${novoId().slice(0, 6)}`,
      descricao: "Criado pelo teste automático; apagado ao final.",
      analista_responsavel: "Teste",
      trimestres: comTrimestre
        ? {
            create: {
              ano: 2026,
              trimestre: "Q4",
              notion_page_id: novoId(),
              stakeholders_db_id: novoId(),
              roadmap_db_id: novoId(),
              evolucoes_db_id: novoId(),
            },
          }
        : undefined,
    },
    select: { id: true },
  });
  projetos.push(id);
  return id;
}

async function criarCiclo(projetoId: string, status: "aberto" | "finalizado" = "aberto", data = "2026-12-10") {
  const { id } = await db.cicloFUP.create({
    data: { data_referencia: new Date(`${data}T00:00:00Z`), status, projetos: { create: [{ projeto_id: projetoId }] } },
    select: { id: true },
  });
  ciclos.push(id);
  return id;
}

const analisesDe = (cicloId: string, projetoId: string) =>
  db.analise.findMany({ where: { ciclo_fup_id: cicloId, projeto_id: projetoId } });

describe("ler o Notion no ciclo e guardar o pacote (SPEC-019)", () => {
  afterAll(async () => {
    await db.analise.deleteMany({ where: { projeto_id: { in: projetos } } });
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("projeto sem análise: cria 1 Análise rascunho com o pacote e o período", async () => {
    const p = await criarProjeto();
    const c = await criarCiclo(p);
    const r = await lerNotionNoCiclo(c, p, notion, SABADO);
    expect(r.ok).toBe(true);
    const [a, ...resto] = await analisesDe(c, p);
    expect(resto).toHaveLength(0);
    expect(a.status).toBe("rascunho");
    expect(a.conteudo).toBeNull();
    expect((a.pacote as PacoteGuardado).versao).toBe(2);
    expect((a.pacote as PacoteGuardado).lido_em).toBe(SABADO.toISOString());
    expect(a.periodo_inicio.toISOString().slice(0, 10)).toBe("2026-12-07");
    expect(a.periodo_fim.toISOString().slice(0, 10)).toBe("2026-12-12");
  });

  it("ler de novo substitui o pacote e continua 1 Análise (RN29)", async () => {
    const p = await criarProjeto();
    const c = await criarCiclo(p);
    await lerNotionNoCiclo(c, p, notion, SABADO);
    const depois = new Date("2026-12-12T15:00:00Z");
    await lerNotionNoCiclo(c, p, notion, depois);
    const lista = await analisesDe(c, p);
    expect(lista).toHaveLength(1);
    expect((lista[0].pacote as PacoteGuardado).lido_em).toBe(depois.toISOString());
  });

  it("só com o pacote: aparece como Notion lido e o ciclo não pode ser fechado", async () => {
    const p = await criarProjeto();
    const c = await criarCiclo(p);
    await lerNotionNoCiclo(c, p, notion, SABADO);
    const ciclo = (await buscarCiclo(c))!;
    const status = statusDoProjeto(ciclo.projetos[0].analises);
    expect(status).toBe("notion-lido");
    expect(podeFecharCiclo({ status: ciclo.status, projetos: [{ status }], canva_link: null })).toBe(false);
  });

  it("período começa na aprovação da última análise aprovada (RN03)", async () => {
    const p = await criarProjeto();
    const anterior = await criarCiclo(p, "finalizado", "2026-11-20");
    await db.analise.create({
      data: {
        ciclo_fup_id: anterior,
        projeto_id: p,
        periodo_inicio: new Date("2026-11-16"),
        periodo_fim: new Date("2026-11-20"),
        conteudo: { teste: true },
        status: "aprovada",
        aprovada_em: new Date("2026-11-27T15:00:00Z"),
      },
    });
    const c = await criarCiclo(p);
    await lerNotionNoCiclo(c, p, notion, SABADO);
    const [a] = await analisesDe(c, p);
    expect(a.periodo_inicio.toISOString().slice(0, 10)).toBe("2026-11-27");
  });

  it("sem trimestre, ciclo finalizado ou análise aprovada no ciclo: nada gravado, com aviso", async () => {
    const semTrimestre = await criarProjeto(false);
    const c1 = await criarCiclo(semTrimestre);
    expect(await lerNotionNoCiclo(c1, semTrimestre, notion, SABADO)).toEqual({
      ok: false,
      erro: mensagemSemTrimestre("2026 Q4"),
    });
    expect(await analisesDe(c1, semTrimestre)).toHaveLength(0);

    const p2 = await criarProjeto();
    const c2 = await criarCiclo(p2, "finalizado");
    expect(await lerNotionNoCiclo(c2, p2, notion, SABADO)).toEqual({ ok: false, erro: ERRO_CICLO_FINALIZADO });
    expect(await analisesDe(c2, p2)).toHaveLength(0);

    const p3 = await criarProjeto();
    const c3 = await criarCiclo(p3);
    await db.analise.create({
      data: {
        ciclo_fup_id: c3,
        projeto_id: p3,
        periodo_inicio: new Date("2026-12-07"),
        periodo_fim: new Date("2026-12-10"),
        conteudo: { teste: true },
        status: "aprovada",
        aprovada_em: new Date(),
      },
    });
    expect(await lerNotionNoCiclo(c3, p3, notion, SABADO)).toEqual({ ok: false, erro: ERRO_JA_APROVADA });
    expect(await analisesDe(c3, p3)).toHaveLength(1);
  });

  it("erro do Notion: nada gravado, aviso de conexão", async () => {
    const p = await criarProjeto();
    const c = await criarCiclo(p);
    expect(await lerNotionNoCiclo(c, p, foraDoAr, SABADO)).toEqual({ ok: false, erro: ERRO_CONEXAO });
    expect(await analisesDe(c, p)).toHaveLength(0);
  });
});
