// Critérios [auto] da SPEC-015 que dependem do banco (testar:completo, branch development).
import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { db, excluirProjeto, listarProjetosParaCiclo } from "../db";

import { ERRO_DATA, ERRO_PROJETO_SUMIU, ERRO_SEM_PROJETO, iniciarCiclo } from "./iniciar";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");

async function criarProjeto(nome: string, trimestres: { ano: number; trimestre: "Q1" | "Q2" | "Q3" | "Q4" }[] = [{ ano: 2026, trimestre: "Q4" }]) {
  const { id } = await db.projeto.create({
    data: {
      nome,
      descricao: "Criado pelo teste automático; apagado ao final.",
      analista_responsavel: "Teste",
      trimestres: {
        create: trimestres.map((t) => ({
          ...t,
          notion_page_id: novoId(),
          stakeholders_db_id: novoId(),
          roadmap_db_id: novoId(),
          evolucoes_db_id: novoId(),
        })),
      },
    },
    select: { id: true },
  });
  projetos.push(id);
  return id;
}

async function iniciar(data: string, ids: string[]) {
  const r = await iniciarCiclo(data, ids);
  if (r.ok) ciclos.push(r.id);
  return r;
}

const contarCiclosDe = (projetoId: string) => db.projetoCiclo.count({ where: { projeto_id: projetoId } });

describe("iniciar ciclo de FUP (SPEC-015)", () => {
  afterAll(async () => {
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("2 projetos marcados: grava 1 ciclo aberto e 2 projetos do ciclo", async () => {
    const a = await criarProjeto("Teste SPEC-015 A");
    const b = await criarProjeto("Teste SPEC-015 B");
    const r = await iniciar("2026-11-15", [a, b]);
    if (!r.ok) throw new Error(r.erro);
    const ciclo = await db.cicloFUP.findUniqueOrThrow({ where: { id: r.id }, include: { projetos: true } });
    expect(ciclo.status).toBe("aberto");
    expect(ciclo.data_referencia.toISOString().slice(0, 10)).toBe("2026-11-15");
    expect(ciclo.projetos.map((p) => p.projeto_id).sort()).toEqual([a, b].sort());
  });

  it("nenhum projeto ou data inválida: nada é gravado", async () => {
    const a = await criarProjeto("Teste SPEC-015 vazio");
    expect(await iniciar("2026-11-15", [])).toEqual({ ok: false, erro: ERRO_SEM_PROJETO });
    expect(await iniciar("2026-02-30", [a])).toEqual({ ok: false, erro: ERRO_DATA });
    expect(await iniciar("", [a])).toEqual({ ok: false, erro: ERRO_DATA });
    expect(await contarCiclosDe(a)).toBe(0);
  });

  it("projeto sem trimestre para a data (mesmo forçando o envio): ciclo não é gravado e o aviso cita o projeto (RN19)", async () => {
    const com = await criarProjeto("Teste SPEC-015 com Q4");
    const sem = await criarProjeto("Teste SPEC-015 só Q3", [{ ano: 2026, trimestre: "Q3" }]);
    const r = await iniciar("2026-11-15", [com, sem]);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.erro).toContain("Teste SPEC-015 só Q3");
    expect(r.erro).toContain("2026 Q4");
    expect(r.erro).not.toContain("Teste SPEC-015 com Q4");
    expect(await contarCiclosDe(com)).toBe(0);
  });

  it("o mesmo projeto enviado duas vezes entra uma só vez (D7)", async () => {
    const a = await criarProjeto("Teste SPEC-015 repetido");
    const r = await iniciar("2026-11-15", [a, a]);
    expect(r).toMatchObject({ ok: true, projetos: 1 });
    expect(await contarCiclosDe(a)).toBe(1);
  });

  it("projeto excluído antes de iniciar: ciclo não é gravado, com aviso para atualizar a tela", async () => {
    const a = await criarProjeto("Teste SPEC-015 existe");
    expect(await iniciar("2026-11-15", [a, randomUUID()])).toEqual({ ok: false, erro: ERRO_PROJETO_SUMIU });
    expect(await iniciar("2026-11-15", [a, "id-invalido"])).toEqual({ ok: false, erro: ERRO_PROJETO_SUMIU });
    expect(await contarCiclosDe(a)).toBe(0);
  });

  it("projeto em dois ciclos: o último ciclo é a data do mais recente; sem ciclo, nenhum", async () => {
    const a = await criarProjeto("Teste SPEC-015 último ciclo");
    const novo = await criarProjeto("Teste SPEC-015 sem ciclo");
    await iniciar("2026-10-05", [a]);
    await iniciar("2026-12-01", [a]);
    await iniciar("2026-11-10", [a]);
    const lista = await listarProjetosParaCiclo();
    expect(lista.find((p) => p.id === a)?.ultimo_ciclo).toBe("2026-12-01");
    expect(lista.find((p) => p.id === novo)?.ultimo_ciclo).toBeNull();
    expect(lista.find((p) => p.id === a)?.trimestres).toEqual([{ ano: 2026, trimestre: "Q4" }]);
  });

  it("excluir o único projeto de um ciclo: ele sai do ciclo e o ciclo continua, sem projetos", async () => {
    const a = await criarProjeto("Teste SPEC-015 excluído");
    const r = await iniciar("2026-11-15", [a]);
    if (!r.ok) throw new Error(r.erro);
    expect(await excluirProjeto(a)).toEqual({ ok: true });
    const ciclo = await db.cicloFUP.findUnique({ where: { id: r.id }, include: { projetos: true } });
    expect(ciclo).not.toBeNull();
    expect(ciclo?.projetos).toEqual([]);
  });

  it("o banco recusa o mesmo projeto duas vezes no mesmo ciclo", async () => {
    const a = await criarProjeto("Teste SPEC-015 trava");
    const r = await iniciar("2026-11-15", [a]);
    if (!r.ok) throw new Error(r.erro);
    await expect(db.projetoCiclo.create({ data: { ciclo_fup_id: r.id, projeto_id: a } })).rejects.toMatchObject({
      code: "P2002",
    });
  });
});
