// Critérios [auto] da SPEC-007 que não dependem do banco.
import { describe, expect, it } from "vitest";
import { ERRO_CAMPO_OBRIGATORIO, ERRO_NAO_E_NOTION, extrairIdNotion } from "../notion/extrair-id.ts";
import {
  ERRO_LINKS_IGUAIS,
  LIMITE_DESCRICAO,
  LIMITE_NOME,
  lerFormulario,
  linkNotion,
  validarProjeto,
  valoresDoProjeto,
  type ValoresFormulario,
} from "./validar.ts";

// Links de exemplo da FTE-001.
function valido(): ValoresFormulario {
  return {
    nome: "Q2 - PIX",
    descricao: "Projeto PIX do Q2",
    analista_responsavel: "Analista Fictício",
    link_pagina: "https://app.notion.com/p/Q2-PIX-efcb4fdf253e82bbb2a6810c720c79c4",
    link_stakeholders: "https://app.notion.com/p/24eb4fdf253e8392a25d819e18377463?v=3e9b4fdf253e83aa9b660870bc53d463",
    link_roadmap: "https://app.notion.com/p/596b4fdf253e838281cb8160f5cece78?v=819b4fdf253e8279b1f588bcc889d98b",
  };
}

describe("validarProjeto (SPEC-007)", () => {
  it("formulário válido devolve só os três IDs, sem os links (RN04)", () => {
    expect(validarProjeto(valido())).toEqual({
      ok: true,
      dados: {
        nome: "Q2 - PIX",
        descricao: "Projeto PIX do Q2",
        analista_responsavel: "Analista Fictício",
        notion_page_id: "efcb4fdf253e82bbb2a6810c720c79c4",
        stakeholders_db_id: "24eb4fdf253e8392a25d819e18377463",
        roadmap_db_id: "596b4fdf253e838281cb8160f5cece78",
      },
    });
  });

  it.each(Object.keys(valido()) as (keyof ValoresFormulario)[])(
    "campo obrigatório vazio é apontado: %s (RN05)",
    (campo) => {
      const r = validarProjeto({ ...valido(), [campo]: "   " });
      expect(r).toEqual({ ok: false, erros: { [campo]: ERRO_CAMPO_OBRIGATORIO } });
    },
  );

  it("link inválido diz o campo e o motivo (RN07)", () => {
    const r = validarProjeto({ ...valido(), link_roadmap: "https://google.com/x" });
    expect(r).toEqual({ ok: false, erros: { link_roadmap: ERRO_NAO_E_NOTION } });
  });

  it("links iguais em campos diferentes são recusados (RN10)", () => {
    const v = valido();
    const r = validarProjeto({ ...v, link_stakeholders: v.link_pagina });
    expect(r).toEqual({
      ok: false,
      erros: { link_pagina: ERRO_LINKS_IGUAIS, link_stakeholders: ERRO_LINKS_IGUAIS },
    });
  });

  it("nome acima do limite é recusado (RN10)", () => {
    expect(validarProjeto({ ...valido(), nome: "a".repeat(LIMITE_NOME) }).ok).toBe(true);
    const r = validarProjeto({ ...valido(), nome: "a".repeat(LIMITE_NOME + 1) });
    expect(r).toEqual({ ok: false, erros: { nome: "máximo de 120 caracteres" } });
  });

  it("descrição acima do limite é recusada (RN10)", () => {
    expect(validarProjeto({ ...valido(), descricao: "a".repeat(LIMITE_DESCRICAO) }).ok).toBe(true);
    const r = validarProjeto({ ...valido(), descricao: "a".repeat(LIMITE_DESCRICAO + 1) });
    expect(r).toEqual({ ok: false, erros: { descricao: "máximo de 1.000 caracteres" } });
  });

  it("lerFormulario remove espaços nas pontas", () => {
    const f = new FormData();
    f.set("nome", "  PIX  ");
    expect(lerFormulario(f).nome).toBe("PIX");
    expect(lerFormulario(f).descricao).toBe("");
  });
});

describe("valores para edição (SPEC-008)", () => {
  it("o link montado a partir do ID devolve o mesmo ID", () => {
    const id = "efcb4fdf253e82bbb2a6810c720c79c4";
    expect(extrairIdNotion(linkNotion(id))).toEqual({ ok: true, id });
  });

  it("o formulário preenchido com o projeto salvo passa na validação sem mudanças", () => {
    const r = validarProjeto(valido());
    if (!r.ok) throw new Error("exemplo inválido");
    expect(validarProjeto(valoresDoProjeto(r.dados))).toEqual(r);
  });
});
