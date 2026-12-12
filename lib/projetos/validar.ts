// Validação do formulário de Projeto (SPEC-007, SPEC-013). Os links do Notion ficam no Trimestre (RN13).
import type { DadosProjeto } from "../db";
import { ERRO_CAMPO_OBRIGATORIO } from "../notion/extrair-id";

/** Campos do formulário, com os nomes usados na tela. */
export type CampoFormulario = "nome" | "descricao" | "analista_responsavel";

export type ValoresFormulario = Record<CampoFormulario, string>;
export type ErrosFormulario = Partial<Record<CampoFormulario | "geral", string>>;

/** Estado do formulário entre tentativas de salvar (SPEC-007, SPEC-008). */
export type EstadoFormulario = { valores: ValoresFormulario; erros: ErrosFormulario; tentativa: number };

export type ResultadoValidacao = { ok: true; dados: DadosProjeto } | { ok: false; erros: ErrosFormulario };

// RN16: limites de tamanho.
export const LIMITE_NOME = 120;
export const LIMITE_DESCRICAO = 1000;

/** Link montado a partir do ID guardado, pois o link original não é guardado (RN13, SPEC-008). */
export function linkNotion(id: string): string {
  return `https://app.notion.com/p/${id}`;
}

/** Valores do formulário de edição a partir do Projeto salvo (SPEC-008). */
export function valoresDoProjeto(projeto: DadosProjeto): ValoresFormulario {
  return {
    nome: projeto.nome,
    descricao: projeto.descricao,
    analista_responsavel: projeto.analista_responsavel,
  };
}

/** Lê os campos de um FormData, sem espaços nas pontas. */
export function lerFormulario(formulario: FormData): ValoresFormulario {
  const ler = (campo: CampoFormulario) => String(formulario.get(campo) ?? "").trim();
  return { nome: ler("nome"), descricao: ler("descricao"), analista_responsavel: ler("analista_responsavel") };
}

export function validarProjeto(entrada: ValoresFormulario): ResultadoValidacao {
  const valores = {
    nome: entrada.nome.trim(),
    descricao: entrada.descricao.trim(),
    analista_responsavel: entrada.analista_responsavel.trim(),
  };
  const erros: ErrosFormulario = {};

  // RN14: obrigatórios. RN16: limites de tamanho.
  if (!valores.nome) erros.nome = ERRO_CAMPO_OBRIGATORIO;
  else if (valores.nome.length > LIMITE_NOME) erros.nome = `máximo de ${LIMITE_NOME} caracteres`;

  if (!valores.descricao) erros.descricao = ERRO_CAMPO_OBRIGATORIO;
  else if (valores.descricao.length > LIMITE_DESCRICAO)
    erros.descricao = `máximo de ${LIMITE_DESCRICAO.toLocaleString("pt-BR")} caracteres`;

  if (!valores.analista_responsavel) erros.analista_responsavel = ERRO_CAMPO_OBRIGATORIO;

  if (Object.keys(erros).length > 0) return { ok: false, erros };
  return { ok: true, dados: valores };
}
