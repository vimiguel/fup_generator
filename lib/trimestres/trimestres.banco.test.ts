// Critérios [auto] da SPEC-013 que dependem do banco (testar:completo, branch development).
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { buscarProjeto, db } from "../db";
import { ERRO_SEM_ACESSO } from "../notion/conferir-trimestre";
import { adicionarTrimestre as adicionarComNotion, editarTrimestre as editarComNotion } from "./salvar";
import { valoresDoTrimestre, type ValoresTrimestre } from "./validar";

const projetos: string[] = [];

// Os links destes testes são fictícios: a conferência do Notion (SPEC-014) é simulada como ok.
const notionOk = async () => ({ ok: true }) as const;
const adicionarTrimestre = (p: string, v: ValoresTrimestre) => adicionarComNotion(p, v, notionOk);
const editarTrimestre = (p: string, t: string, v: ValoresTrimestre) => editarComNotion(p, t, v, notionOk);
const novoId = () => randomBytes(16).toString("hex");
const link = (id = novoId()) => `https://app.notion.com/p/${id}`;

function valores(ano = "2026", trimestre = "Q4", pagina = novoId()): ValoresTrimestre {
  return {
    ano,
    trimestre,
    link_pagina: link(pagina),
    link_stakeholders: link(),
    link_roadmap: link(),
    link_evolucoes: link(),
  };
}

async function criarProjeto(nome = "Projeto de teste SPEC-013") {
  const { id } = await db.projeto.create({
    data: { nome, descricao: "Criado pelo teste automático; apagado ao final.", analista_responsavel: "Teste" },
    select: { id: true },
  });
  projetos.push(id);
  return id;
}

describe("trimestres do projeto no banco (SPEC-013)", () => {
  afterAll(async () => {
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("grava o trimestre com os 4 IDs e lista do mais recente para o mais antigo", async () => {
    const projeto = await criarProjeto();
    expect((await adicionarTrimestre(projeto, valores("2026", "Q2"))).ok).toBe(true);
    expect((await adicionarTrimestre(projeto, valores("2026", "Q4"))).ok).toBe(true);
    expect((await adicionarTrimestre(projeto, valores("2025", "Q4"))).ok).toBe(true);
    const lido = await buscarProjeto(projeto);
    expect(lido?.trimestres.map((t) => `${t.ano} ${t.trimestre}`)).toEqual(["2026 Q4", "2026 Q2", "2025 Q4"]);
    expect(lido?.trimestres[0].evolucoes_db_id).toMatch(/^[0-9a-f]{32}$/);
  });

  it("recusa o mesmo ano + trimestre no mesmo projeto, com mensagem no campo trimestre (RN15)", async () => {
    const projeto = await criarProjeto();
    expect((await adicionarTrimestre(projeto, valores())).ok).toBe(true);
    const r = await adicionarTrimestre(projeto, valores());
    expect(r).toEqual({ ok: false, erros: { trimestre: "este projeto já tem o trimestre 2026 Q4" } });
    expect(await db.trimestreProjeto.count({ where: { projeto_id: projeto } })).toBe(1);
  });

  it("aceita o mesmo ano + trimestre em projetos diferentes", async () => {
    expect((await adicionarTrimestre(await criarProjeto(), valores())).ok).toBe(true);
    expect((await adicionarTrimestre(await criarProjeto(), valores())).ok).toBe(true);
  });

  it("recusa a página do Notion já usada no trimestre de qualquer projeto (RN15)", async () => {
    const pagina = novoId();
    expect((await adicionarTrimestre(await criarProjeto("Projeto dono da página"), valores("2026", "Q4", pagina))).ok).toBe(true);
    const r = await adicionarTrimestre(await criarProjeto(), valores("2026", "Q3", pagina));
    expect(r).toEqual({
      ok: false,
      erros: { link_pagina: "esta página do Notion já está no trimestre 2026 Q4 do projeto Projeto dono da página" },
    });
  });

  it("editar troca um link sem acusar duplicidade com ele mesmo (RN18)", async () => {
    const projeto = await criarProjeto();
    const r = await adicionarTrimestre(projeto, valores());
    if (!r.ok) throw new Error("falha ao criar trimestre");
    const salvo = await db.trimestreProjeto.findUniqueOrThrow({ where: { id: r.id } });
    const novoRoadmap = novoId();
    const e = await editarTrimestre(projeto, r.id, { ...valoresDoTrimestre(salvo), link_roadmap: link(novoRoadmap) });
    expect(e).toEqual({ ok: true, id: r.id });
    expect((await db.trimestreProjeto.findUniqueOrThrow({ where: { id: r.id } })).roadmap_db_id).toBe(novoRoadmap);
  });

  it("projeto ou trimestre inexistente devolve não encontrado", async () => {
    expect(await adicionarTrimestre("id-invalido", valores())).toEqual({ ok: false, naoEncontrado: true });
    const projeto = await criarProjeto();
    expect(await editarTrimestre(projeto, "id-invalido", valores())).toEqual({ ok: false, naoEncontrado: true });
  });

  it("o banco recusa dois trimestres iguais no mesmo projeto e páginas repetidas (RN15)", async () => {
    const projeto = await criarProjeto();
    const base = {
      projeto_id: projeto,
      ano: 2027,
      trimestre: "Q1" as const,
      notion_page_id: novoId(),
      stakeholders_db_id: novoId(),
      roadmap_db_id: novoId(),
    };
    await db.trimestreProjeto.create({ data: base });
    await expect(db.trimestreProjeto.create({ data: { ...base, notion_page_id: novoId() } })).rejects.toMatchObject({
      code: "P2002",
    });
    await expect(
      db.trimestreProjeto.create({ data: { ...base, trimestre: "Q2", notion_page_id: base.notion_page_id } }),
    ).rejects.toMatchObject({ code: "P2002" });
  });

  it("SPEC-014: Notion com erro não grava nada", async () => {
    const projeto = await criarProjeto();
    const r = await adicionarComNotion(projeto, valores(), async () => ({ ok: false, erros: { link_pagina: ERRO_SEM_ACESSO } }));
    expect(r).toEqual({ ok: false, erros: { link_pagina: ERRO_SEM_ACESSO } });
    expect(await db.trimestreProjeto.count({ where: { projeto_id: projeto } })).toBe(0);
  });

  it("SPEC-014: trimestre salvo que perdeu a conexão, editado sem mudar links, mostra a orientação de conectar", async () => {
    const projeto = await criarProjeto();
    const r = await adicionarTrimestre(projeto, valores());
    if (!r.ok) throw new Error("falha ao criar trimestre");
    const salvo = await db.trimestreProjeto.findUniqueOrThrow({ where: { id: r.id } });
    let conferiu = false;
    const e = await editarComNotion(projeto, r.id, valoresDoTrimestre(salvo), async () => {
      conferiu = true;
      return { ok: false, erros: { link_pagina: ERRO_SEM_ACESSO } };
    });
    expect(conferiu).toBe(true);
    expect(e).toEqual({ ok: false, erros: { link_pagina: ERRO_SEM_ACESSO } });
  });

  it("depois da migração, o índice de análise aprovada continua existindo", async () => {
    const indices = await db.$queryRaw<{ indexname: string }[]>`
      SELECT indexname FROM pg_indexes WHERE indexname = 'analise_uma_aprovada_por_projeto_ciclo'`;
    expect(indices).toHaveLength(1);
  });
});
