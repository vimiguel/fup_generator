// Criar e editar Trimestre do projeto (SPEC-013, SPEC-014): valida, confere duplicidades (RN15),
// confere o Notion (RN17) e só então grava (RN07).
import {
  atualizarTrimestre,
  buscarProjeto,
  buscarTrimestre,
  buscarTrimestrePorPaginaNotion,
  buscarTrimestrePorPeriodo,
  criarTrimestre,
  type DadosTrimestre,
} from "../db";
import { criarConferenciaTrimestre, type ConferirTrimestre } from "../notion/conferir-trimestre";
import { rotuloTrimestre, validarTrimestre, type ErrosTrimestre, type ValoresTrimestre } from "./validar";

export type ResultadoTrimestre =
  | { ok: true; id: string }
  | { ok: false; naoEncontrado: true }
  | { ok: false; naoEncontrado?: false; erros: ErrosTrimestre };

export function mensagemPeriodoRepetido(dados: { ano: number; trimestre: string }): string {
  return `este projeto já tem o trimestre ${rotuloTrimestre(dados)}`;
}

export function mensagemPaginaRepetida(existente: { ano: number; trimestre: string; projeto: { nome: string } }): string {
  return `esta página do Notion já está no trimestre ${rotuloTrimestre(existente)} do projeto ${existente.projeto.nome}`;
}

/** RN15: ano + trimestre único no projeto e página única entre todos os trimestres. */
async function conferirDuplicidade(
  projetoId: string,
  dados: DadosTrimestre,
  proprioId?: string,
): Promise<ErrosTrimestre | null> {
  const mesmoPeriodo = await buscarTrimestrePorPeriodo(projetoId, dados.ano, dados.trimestre);
  if (mesmoPeriodo && mesmoPeriodo.id !== proprioId) return { trimestre: mensagemPeriodoRepetido(dados) };
  const mesmaPagina = await buscarTrimestrePorPaginaNotion(dados.notion_page_id);
  if (mesmaPagina && mesmaPagina.id !== proprioId) return { link_pagina: mensagemPaginaRepetida(mesmaPagina) };
  return null;
}

/** Corrida (ex.: dois cliques em Salvar): a trava única do banco segura e a mensagem é refeita. */
async function tratarCorrida(erro: unknown, projetoId: string, dados: DadosTrimestre): Promise<ResultadoTrimestre> {
  if ((erro as { code?: string }).code !== "P2002") throw erro;
  const erros = (await conferirDuplicidade(projetoId, dados)) ?? { trimestre: mensagemPeriodoRepetido(dados) };
  return { ok: false, erros };
}

export async function adicionarTrimestre(
  projetoId: string,
  valores: ValoresTrimestre,
  conferir: ConferirTrimestre = criarConferenciaTrimestre(),
): Promise<ResultadoTrimestre> {
  const validacao = validarTrimestre(valores);
  if (!validacao.ok) return validacao;
  if (!(await buscarProjeto(projetoId))) return { ok: false, naoEncontrado: true };

  const erros = await conferirDuplicidade(projetoId, validacao.dados);
  if (erros) return { ok: false, erros };

  // RN17: nada é salvo se o Notion não estiver acessível ou fora do padrão.
  const conferencia = await conferir(validacao.dados);
  if (!conferencia.ok) return conferencia;

  try {
    const { id } = await criarTrimestre(projetoId, validacao.dados);
    return { ok: true, id };
  } catch (erro) {
    return tratarCorrida(erro, projetoId, validacao.dados);
  }
}

/** RN18: editar um trimestre não depende de ciclo aberto. SPEC-014: confere o Notion mesmo sem mudar links. */
export async function editarTrimestre(
  projetoId: string,
  trimestreId: string,
  valores: ValoresTrimestre,
  conferir: ConferirTrimestre = criarConferenciaTrimestre(),
): Promise<ResultadoTrimestre> {
  const validacao = validarTrimestre(valores);
  if (!validacao.ok) return validacao;
  if (!(await buscarTrimestre(projetoId, trimestreId))) return { ok: false, naoEncontrado: true };

  const erros = await conferirDuplicidade(projetoId, validacao.dados, trimestreId);
  if (erros) return { ok: false, erros };

  const conferencia = await conferir(validacao.dados);
  if (!conferencia.ok) return conferencia;

  try {
    await atualizarTrimestre(trimestreId, validacao.dados);
    return { ok: true, id: trimestreId };
  } catch (erro) {
    if ((erro as { code?: string }).code === "P2025") return { ok: false, naoEncontrado: true };
    return tratarCorrida(erro, projetoId, validacao.dados);
  }
}
