// Critérios [auto] da SPEC-017 (RN30, RN18), com banco (testar:completo, branch development).
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { db } from "../db";
import { adicionarTrimestre, editarTrimestre } from "../trimestres/salvar";
import { valoresDoTrimestre } from "../trimestres/validar";
import { ERRO_CICLO_ABERTO, editarProjeto } from "./editar";
import { valoresDoProjeto } from "./validar";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");
const notionOk = async () => ({ ok: true }) as const;

async function criarProjeto(nome = "Teste SPEC-017") {
  const p = await db.projeto.create({
    data: { nome, descricao: "Criado pelo teste automático; apagado ao final.", analista_responsavel: "Teste" },
  });
  projetos.push(p.id);
  return p;
}

async function criarCiclo(status: "aberto" | "finalizado", projetoIds: string[]) {
  const { id } = await db.cicloFUP.create({
    data: {
      data_referencia: new Date("2026-12-15T00:00:00Z"),
      status,
      projetos: { create: projetoIds.map((projeto_id) => ({ projeto_id })) },
    },
    select: { id: true },
  });
  ciclos.push(id);
  return id;
}

describe("bloquear edição de projeto com ciclo aberto (SPEC-017, RN30)", () => {
  afterAll(async () => {
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("projeto em ciclo aberto: nada é gravado e vem a mensagem da RN30", async () => {
    const p = await criarProjeto();
    await criarCiclo("aberto", [p.id]);
    const r = await editarProjeto(p.id, { ...valoresDoProjeto(p), nome: "Nome novo" });
    expect(r).toEqual({ ok: false, erros: { geral: ERRO_CICLO_ABERTO } });
    expect((await db.projeto.findUniqueOrThrow({ where: { id: p.id } })).nome).toBe("Teste SPEC-017");
  });

  it("ciclo aberto sem o projeto: a edição é gravada", async () => {
    const p = await criarProjeto();
    const outro = await criarProjeto("Teste SPEC-017 outro");
    await criarCiclo("aberto", [outro.id]);
    expect(await editarProjeto(p.id, { ...valoresDoProjeto(p), nome: "Nome livre" })).toEqual({ ok: true });
    expect((await db.projeto.findUniqueOrThrow({ where: { id: p.id } })).nome).toBe("Nome livre");
  });

  it("projeto só em ciclos finalizados: a edição é gravada", async () => {
    const p = await criarProjeto();
    await criarCiclo("finalizado", [p.id]);
    expect(await editarProjeto(p.id, { ...valoresDoProjeto(p), analista_responsavel: "Outra" })).toEqual({ ok: true });
  });

  it("projeto em ciclo aberto: adicionar e editar trimestre continua livre (RN18)", async () => {
    const p = await criarProjeto();
    await criarCiclo("aberto", [p.id]);
    const link = () => `https://app.notion.com/p/${novoId()}`;
    const r = await adicionarTrimestre(
      p.id,
      { ano: "2026", trimestre: "Q4", link_pagina: link(), link_stakeholders: link(), link_roadmap: link(), link_evolucoes: link() },
      notionOk,
    );
    if (!r.ok) throw new Error("falha ao adicionar trimestre");
    const salvo = await db.trimestreProjeto.findUniqueOrThrow({ where: { id: r.id } });
    const e = await editarTrimestre(p.id, r.id, { ...valoresDoTrimestre(salvo), link_roadmap: link() }, notionOk);
    expect(e).toEqual({ ok: true, id: r.id });
  });
});
