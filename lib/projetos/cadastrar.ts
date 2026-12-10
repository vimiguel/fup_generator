// Cadastro de Projeto (SPEC-007): valida, confere duplicidade e grava.
import { buscarProjetoPorPaginaNotion, criarProjeto } from "../db";
import { validarProjeto, type ErrosFormulario, type ValoresFormulario } from "./validar";

export type ResultadoCadastro = { ok: true; id: string } | { ok: false; erros: ErrosFormulario };

export function mensagemDuplicado(nome: string): string {
  return `Esta página do Notion já está cadastrada no projeto ${nome}`;
}

export async function cadastrarProjeto(valores: ValoresFormulario): Promise<ResultadoCadastro> {
  const validacao = validarProjeto(valores);
  if (!validacao.ok) return validacao;

  // RN06: a mesma página do Notion não pode estar em dois Projetos (o nome pode repetir).
  const existente = await buscarProjetoPorPaginaNotion(validacao.dados.notion_page_id);
  if (existente) return { ok: false, erros: { link_pagina: mensagemDuplicado(existente.nome) } };

  try {
    const { id } = await criarProjeto(validacao.dados);
    return { ok: true, id };
  } catch (erro) {
    // Corrida (ex.: dois cliques em Salvar): a trava única do banco segura a duplicidade.
    if ((erro as { code?: string }).code === "P2002") {
      const outro = await buscarProjetoPorPaginaNotion(validacao.dados.notion_page_id);
      return { ok: false, erros: { link_pagina: mensagemDuplicado(outro?.nome ?? "existente") } };
    }
    throw erro;
  }
}
