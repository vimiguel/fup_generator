// Critérios [auto] da SPEC-007/SPEC-013 que dependem do banco (testar:completo, branch development).
import { afterAll, describe, expect, it } from "vitest";
import { db } from "../db";
import { cadastrarProjeto } from "./cadastrar";
import type { ValoresFormulario } from "./validar";

const criados: string[] = [];

function valores(nome = "Projeto de teste SPEC-007"): ValoresFormulario {
  return { nome, descricao: "Criado pelo teste automático; apagado ao final.", analista_responsavel: "Teste" };
}

async function cadastrar(v: ValoresFormulario) {
  const r = await cadastrarProjeto(v);
  if (r.ok) criados.push(r.id);
  return r;
}

describe("cadastro de projeto no banco (SPEC-007, SPEC-013)", () => {
  afterAll(async () => {
    await db.projeto.deleteMany({ where: { id: { in: criados } } });
    await db.$disconnect();
  });

  it("grava o projeto só com nome, descrição e analista, sem trimestres (RN13)", async () => {
    const r = await cadastrar(valores());
    if (!r.ok) throw new Error("cadastro falhou");
    const salvo = await db.projeto.findUniqueOrThrow({ where: { id: r.id }, include: { trimestres: true } });
    expect(salvo.nome).toBe("Projeto de teste SPEC-007");
    expect(salvo.trimestres).toEqual([]);
  });

  it("aceita dois projetos com o mesmo nome (RN15)", async () => {
    const nome = `Nome repetido ${Date.now()}`;
    expect((await cadastrar(valores(nome))).ok).toBe(true);
    expect((await cadastrar(valores(nome))).ok).toBe(true);
    expect(await db.projeto.count({ where: { nome } })).toBe(2);
  });

  it("campo vazio não grava nada (RN14)", async () => {
    const descricao = `Não deve ser gravado ${Date.now()}`;
    expect((await cadastrar({ ...valores(), nome: " ", descricao })).ok).toBe(false);
    expect(await db.projeto.count({ where: { descricao } })).toBe(0);
  });
});
