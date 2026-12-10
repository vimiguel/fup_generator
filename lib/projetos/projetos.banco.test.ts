// Critérios [auto] da SPEC-007 que dependem do banco (testar:completo, branch development).
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { db } from "../db";
import { cadastrarProjeto } from "./cadastrar";
import type { ValoresFormulario } from "./validar";

const criados: string[] = [];
const novoId = () => randomBytes(16).toString("hex");

function valores(pagina = novoId(), nome = "Projeto de teste SPEC-007"): ValoresFormulario {
  return {
    nome,
    descricao: "Criado pelo teste automático; apagado ao final.",
    analista_responsavel: "Teste",
    link_pagina: `https://app.notion.com/p/Teste-${pagina}`,
    link_stakeholders: `https://app.notion.com/p/${novoId()}?v=${novoId()}`,
    link_roadmap: `https://app.notion.com/p/${novoId()}?v=${novoId()}`,
  };
}

async function cadastrar(v: ValoresFormulario) {
  const r = await cadastrarProjeto(v);
  if (r.ok) criados.push(r.id);
  return r;
}

describe("cadastro de projeto no banco (SPEC-007)", () => {
  afterAll(async () => {
    await db.projeto.deleteMany({ where: { id: { in: criados } } });
    await db.$disconnect();
  });

  it("grava o projeto com os três IDs", async () => {
    const pagina = novoId();
    const r = await cadastrar(valores(pagina));
    expect(r.ok).toBe(true);
    const salvo = await db.projeto.findUnique({ where: { notion_page_id: pagina } });
    expect(salvo?.notion_page_id).toBe(pagina);
  });

  it("recusa a mesma página do Notion e cita o projeto existente (RN06)", async () => {
    const pagina = novoId();
    expect((await cadastrar(valores(pagina, "Projeto original"))).ok).toBe(true);
    const r = await cadastrar(valores(pagina, "Outro nome"));
    expect(r).toEqual({
      ok: false,
      erros: { link_pagina: "Esta página do Notion já está cadastrada no projeto Projeto original" },
    });
    expect(await db.projeto.count({ where: { notion_page_id: pagina } })).toBe(1);
  });

  it("aceita dois projetos com o mesmo nome e páginas diferentes (RN06)", async () => {
    const nome = `Nome repetido ${novoId()}`;
    expect((await cadastrar(valores(novoId(), nome))).ok).toBe(true);
    expect((await cadastrar(valores(novoId(), nome))).ok).toBe(true);
    expect(await db.projeto.count({ where: { nome } })).toBe(2);
  });

  it("o banco recusa dois projetos com o mesmo notion_page_id (RN06)", async () => {
    const pagina = novoId();
    const base = {
      nome: "Trava do banco",
      descricao: "teste",
      analista_responsavel: "Teste",
      notion_page_id: pagina,
      stakeholders_db_id: novoId(),
      roadmap_db_id: novoId(),
    };
    const { id } = await db.projeto.create({ data: base });
    criados.push(id);
    await expect(
      db.projeto.create({ data: { ...base, stakeholders_db_id: novoId(), roadmap_db_id: novoId() } }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});
