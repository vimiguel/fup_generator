// Critérios [auto] da SPEC-008/SPEC-013 que dependem do banco (testar:completo, branch development).
import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { db } from "../db";
import { cadastrarProjeto } from "./cadastrar";
import { editarProjeto } from "./editar";
import { valoresDoProjeto, type ValoresFormulario } from "./validar";

const criados: string[] = [];

function valores(nome = "Projeto de teste SPEC-008"): ValoresFormulario {
  return { nome, descricao: "Criado pelo teste automático; apagado ao final.", analista_responsavel: "Teste" };
}

async function criar() {
  const r = await cadastrarProjeto(valores());
  if (!r.ok) throw new Error("falha ao criar projeto de teste");
  criados.push(r.id);
  return db.projeto.findUniqueOrThrow({ where: { id: r.id } });
}

describe("edição de projeto no banco (SPEC-008, SPEC-013)", () => {
  afterAll(async () => {
    await db.projeto.deleteMany({ where: { id: { in: criados } } });
    await db.$disconnect();
  });

  it("troca nome e analista e atualiza atualizado_em", async () => {
    const antes = await criar();
    const r = await editarProjeto(antes.id, { ...valoresDoProjeto(antes), nome: "Novo nome", analista_responsavel: "Outra" });
    expect(r).toEqual({ ok: true });
    const depois = await db.projeto.findUniqueOrThrow({ where: { id: antes.id } });
    expect(depois.nome).toBe("Novo nome");
    expect(depois.analista_responsavel).toBe("Outra");
    expect(depois.atualizado_em.getTime()).toBeGreaterThan(antes.atualizado_em.getTime());
  });

  it("campo vazio não altera o projeto (RN14)", async () => {
    const antes = await criar();
    const r = await editarProjeto(antes.id, { ...valoresDoProjeto(antes), descricao: "" });
    expect(r.ok).toBe(false);
    expect((await db.projeto.findUniqueOrThrow({ where: { id: antes.id } })).descricao).toBe(antes.descricao);
  });

  it("projeto inexistente (ex.: excluído em outra aba) devolve não encontrado", async () => {
    expect(await editarProjeto(randomUUID(), valores())).toEqual({ ok: false, naoEncontrado: true });
    expect(await editarProjeto("id-invalido", valores())).toEqual({ ok: false, naoEncontrado: true });
  });
});
