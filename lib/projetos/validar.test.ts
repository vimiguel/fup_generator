// Critérios [auto] da SPEC-007/SPEC-013 que não dependem do banco: o Projeto tem só nome, descrição e analista.
import { describe, expect, it } from "vitest";
import { ERRO_CAMPO_OBRIGATORIO, extrairIdNotion } from "../notion/extrair-id.ts";
import {
  LIMITE_DESCRICAO,
  LIMITE_NOME,
  lerFormulario,
  linkNotion,
  validarProjeto,
  valoresDoProjeto,
  type ValoresFormulario,
} from "./validar.ts";

function valido(): ValoresFormulario {
  return { nome: "Q2 - PIX", descricao: "Projeto PIX do Q2", analista_responsavel: "Analista Fictício" };
}

describe("validarProjeto (SPEC-007, SPEC-013)", () => {
  it("formulário válido devolve nome, descrição e analista, sem IDs do Notion (RN13)", () => {
    expect(validarProjeto(valido())).toEqual({ ok: true, dados: valido() });
  });

  it.each(Object.keys(valido()) as (keyof ValoresFormulario)[])(
    "campo obrigatório vazio é apontado: %s (RN14)",
    (campo) => {
      const r = validarProjeto({ ...valido(), [campo]: "   " });
      expect(r).toEqual({ ok: false, erros: { [campo]: ERRO_CAMPO_OBRIGATORIO } });
    },
  );

  it("nome acima do limite é recusado (RN16)", () => {
    expect(validarProjeto({ ...valido(), nome: "a".repeat(LIMITE_NOME) }).ok).toBe(true);
    const r = validarProjeto({ ...valido(), nome: "a".repeat(LIMITE_NOME + 1) });
    expect(r).toEqual({ ok: false, erros: { nome: "máximo de 120 caracteres" } });
  });

  it("descrição acima do limite é recusada (RN16)", () => {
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
