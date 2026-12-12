// Cadastro de Projeto (SPEC-007, SPEC-013): valida e grava. Os links do Notion entram depois, por trimestre.
import { criarProjeto } from "../db";
import { validarProjeto, type ErrosFormulario, type ValoresFormulario } from "./validar";

export type ResultadoCadastro = { ok: true; id: string } | { ok: false; erros: ErrosFormulario };

export async function cadastrarProjeto(valores: ValoresFormulario): Promise<ResultadoCadastro> {
  // RN14, RN16.
  const validacao = validarProjeto(valores);
  if (!validacao.ok) return validacao;
  const { id } = await criarProjeto(validacao.dados);
  return { ok: true, id };
}
