// Critérios [auto] da SPEC-009 e da SPEC-013 (testar:completo, branch development).
import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db, excluirProjeto } from "../db";

const projetos: string[] = [];
let cicloId: string;
const novoId = () => randomBytes(16).toString("hex");

async function criarProjeto(analises: number) {
  const { id } = await db.projeto.create({
    data: {
      nome: "Projeto de teste SPEC-009",
      descricao: "Criado pelo teste automático; apagado ao final.",
      analista_responsavel: "Teste",
      trimestres: {
        create: {
          ano: 2026,
          trimestre: "Q4",
          notion_page_id: novoId(),
          stakeholders_db_id: novoId(),
          roadmap_db_id: novoId(),
          evolucoes_db_id: novoId(),
        },
      },
    },
    select: { id: true },
  });
  projetos.push(id);
  for (let i = 0; i < analises; i++) {
    await db.analise.create({
      data: {
        projeto_id: id,
        ciclo_fup_id: cicloId,
        periodo_inicio: new Date("2026-12-01"),
        periodo_fim: new Date("2026-12-07"),
        conteudo: { teste: true },
      },
    });
  }
  return id;
}

describe("exclusão de projeto no banco (SPEC-009)", () => {
  beforeAll(async () => {
    ({ id: cicloId } = await db.cicloFUP.create({
      data: { data_referencia: new Date("2026-12-07") },
      select: { id: true },
    }));
  });

  afterAll(async () => {
    await db.analise.deleteMany({ where: { projeto_id: { in: projetos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.cicloFUP.delete({ where: { id: cicloId } });
    await db.$disconnect();
  });

  it("projeto sem análises some do banco", async () => {
    const id = await criarProjeto(0);
    expect(await excluirProjeto(id)).toEqual({ ok: true });
    expect(await db.projeto.findUnique({ where: { id } })).toBeNull();
  });

  it("projeto some junto com os seus trimestres (RN08, SPEC-013)", async () => {
    const id = await criarProjeto(0);
    expect(await db.trimestreProjeto.count({ where: { projeto_id: id } })).toBe(1);
    expect(await excluirProjeto(id)).toEqual({ ok: true });
    expect(await db.trimestreProjeto.count({ where: { projeto_id: id } })).toBe(0);
  });

  it("projeto com análises: some com todas as suas análises; as de outro projeto continuam (RN08)", async () => {
    const alvo = await criarProjeto(3);
    const outro = await criarProjeto(2);
    expect(await excluirProjeto(alvo)).toEqual({ ok: true });
    expect(await db.projeto.findUnique({ where: { id: alvo } })).toBeNull();
    expect(await db.analise.count({ where: { projeto_id: alvo } })).toBe(0);
    expect(await db.analise.count({ where: { projeto_id: outro } })).toBe(2);
    // Ciclo que perde análises é mantido (decisão provisória do MVP).
    expect(await db.cicloFUP.findUnique({ where: { id: cicloId } })).not.toBeNull();
  });

  it("falha no meio da exclusão: nada é apagado", async () => {
    const id = await criarProjeto(2);
    await expect(
      excluirProjeto(id, {
        antesDeApagarProjeto: async () => {
          throw new Error("falha simulada");
        },
      }),
    ).rejects.toThrow("falha simulada");
    expect(await db.projeto.findUnique({ where: { id } })).not.toBeNull();
    expect(await db.analise.count({ where: { projeto_id: id } })).toBe(2);
  });

  it("projeto inexistente (ex.: excluído em outra aba) devolve não encontrado", async () => {
    expect(await excluirProjeto(randomUUID())).toEqual({ ok: false, naoEncontrado: true });
    expect(await excluirProjeto("id-invalido")).toEqual({ ok: false, naoEncontrado: true });
  });

  it("a trava do banco continua: apagar projeto com análises direto falha", async () => {
    const id = await criarProjeto(1);
    await expect(db.projeto.delete({ where: { id } })).rejects.toBeTruthy();
  });
});
