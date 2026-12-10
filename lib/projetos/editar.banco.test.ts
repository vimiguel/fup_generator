// Critérios [auto] da SPEC-008 que dependem do banco (testar:completo, branch development).
import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { db } from "../db";
import { cadastrarProjeto } from "./cadastrar";
import { editarProjeto } from "./editar";
import { linkNotion, valoresDoProjeto, type ValoresFormulario } from "./validar";

const criados: string[] = [];
const novoId = () => randomBytes(16).toString("hex");

function valores(nome = "Projeto de teste SPEC-008"): ValoresFormulario {
  return {
    nome,
    descricao: "Criado pelo teste automático; apagado ao final.",
    analista_responsavel: "Teste",
    link_pagina: linkNotion(novoId()),
    link_stakeholders: linkNotion(novoId()),
    link_roadmap: linkNotion(novoId()),
  };
}

async function criar(nome?: string) {
  const r = await cadastrarProjeto(valores(nome));
  if (!r.ok) throw new Error("falha ao criar projeto de teste");
  criados.push(r.id);
  return (await db.projeto.findUniqueOrThrow({ where: { id: r.id } }));
}

describe("edição de projeto no banco (SPEC-008)", () => {
  afterAll(async () => {
    await db.projeto.deleteMany({ where: { id: { in: criados } } });
    await db.$disconnect();
  });

  it("troca os três links por outro quarter: IDs mudam e atualizado_em é atualizado", async () => {
    const antes = await criar();
    const novos = { pagina: novoId(), stakeholders: novoId(), roadmap: novoId() };
    const r = await editarProjeto(antes.id, {
      ...valoresDoProjeto(antes),
      link_pagina: `https://app.notion.com/p/Q3-PIX-${novos.pagina}`,
      link_stakeholders: `https://app.notion.com/p/${novos.stakeholders}?v=${novoId()}`,
      link_roadmap: `https://app.notion.com/p/${novos.roadmap}?v=${novoId()}`,
    });
    expect(r).toEqual({ ok: true });
    const depois = await db.projeto.findUniqueOrThrow({ where: { id: antes.id } });
    expect(depois.notion_page_id).toBe(novos.pagina);
    expect(depois.stakeholders_db_id).toBe(novos.stakeholders);
    expect(depois.roadmap_db_id).toBe(novos.roadmap);
    expect(depois.atualizado_em.getTime()).toBeGreaterThan(antes.atualizado_em.getTime());
  });

  it("salvar sem mudar nada mantém o projeto e não acusa duplicidade com ele mesmo", async () => {
    const antes = await criar();
    expect(await editarProjeto(antes.id, valoresDoProjeto(antes))).toEqual({ ok: true });
    const depois = await db.projeto.findUniqueOrThrow({ where: { id: antes.id } });
    expect({ ...depois, atualizado_em: null }).toEqual({ ...antes, atualizado_em: null });
  });

  it("recusa a página de outro projeto e cita o projeto que já a usa (RN06)", async () => {
    const outro = await criar("Projeto dono da página");
    const editado = await criar();
    const r = await editarProjeto(editado.id, {
      ...valoresDoProjeto(editado),
      link_pagina: linkNotion(outro.notion_page_id),
    });
    expect(r).toEqual({
      ok: false,
      erros: { link_pagina: "Esta página do Notion já está cadastrada no projeto Projeto dono da página" },
    });
    const depois = await db.projeto.findUniqueOrThrow({ where: { id: editado.id } });
    expect(depois.notion_page_id).toBe(editado.notion_page_id);
  });

  it("projeto inexistente (ex.: excluído em outra aba) devolve não encontrado", async () => {
    expect(await editarProjeto(randomUUID(), valores())).toEqual({ ok: false, naoEncontrado: true });
    expect(await editarProjeto("id-invalido", valores())).toEqual({ ok: false, naoEncontrado: true });
  });
});
