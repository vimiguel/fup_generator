// Edição de Projeto (SPEC-008): mesmas validações do cadastro; a duplicidade ignora o próprio projeto.
import { atualizarProjeto, buscarProjeto, buscarProjetoPorPaginaNotion } from "../db";
import { mensagemDuplicado } from "./cadastrar";
import { validarProjeto, type ErrosFormulario, type ValoresFormulario } from "./validar";

export const ERRO_NAO_ENCONTRADO = "projeto não encontrado";

export type ResultadoEdicao =
  | { ok: true }
  | { ok: false; naoEncontrado: true }
  | { ok: false; naoEncontrado?: false; erros: ErrosFormulario };

export async function editarProjeto(id: string, valores: ValoresFormulario): Promise<ResultadoEdicao> {
  // RN05, RN07, RN10 (e RN04: só os IDs).
  const validacao = validarProjeto(valores);
  if (!validacao.ok) return validacao;

  if (!(await buscarProjeto(id))) return { ok: false, naoEncontrado: true };

  // RN06: a página não pode ser a de outro projeto; manter a própria é permitido.
  const existente = await buscarProjetoPorPaginaNotion(validacao.dados.notion_page_id);
  if (existente && existente.id !== id) {
    return { ok: false, erros: { link_pagina: mensagemDuplicado(existente.nome) } };
  }

  try {
    await atualizarProjeto(id, validacao.dados);
    return { ok: true };
  } catch (erro) {
    const codigo = (erro as { code?: string }).code;
    // Excluído em outra aba enquanto era editado.
    if (codigo === "P2025") return { ok: false, naoEncontrado: true };
    // Corrida com outro cadastro da mesma página: a trava única do banco segura.
    if (codigo === "P2002") {
      const outro = await buscarProjetoPorPaginaNotion(validacao.dados.notion_page_id);
      return { ok: false, erros: { link_pagina: mensagemDuplicado(outro?.nome ?? "existente") } };
    }
    throw erro;
  }
}
