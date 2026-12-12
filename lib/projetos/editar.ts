// Edição de Projeto (SPEC-008, SPEC-013, SPEC-017): nome, descrição e analista. Os links ficam no Trimestre.
import { atualizarProjeto, buscarCicloAbertoDoProjeto, buscarProjeto } from "../db";
import { validarProjeto, type ErrosFormulario, type ValoresFormulario } from "./validar";

export const ERRO_NAO_ENCONTRADO = "projeto não encontrado";
export const ERRO_CICLO_ABERTO = "Este projeto não pode ser editado enquanto estiver em um ciclo de FUP aberto.";

export type ResultadoEdicao =
  | { ok: true }
  | { ok: false; naoEncontrado: true }
  | { ok: false; naoEncontrado?: false; erros: ErrosFormulario };

export async function editarProjeto(id: string, valores: ValoresFormulario): Promise<ResultadoEdicao> {
  // RN14, RN16.
  const validacao = validarProjeto(valores);
  if (!validacao.ok) return validacao;

  if (!(await buscarProjeto(id))) return { ok: false, naoEncontrado: true };

  // RN30: projeto em ciclo aberto não é editado; fora dos ciclos abertos, segue editável. Trimestres seguem livres (RN18).
  if (await buscarCicloAbertoDoProjeto(id)) return { ok: false, erros: { geral: ERRO_CICLO_ABERTO } };

  try {
    await atualizarProjeto(id, validacao.dados);
    return { ok: true };
  } catch (erro) {
    // Excluído em outra aba enquanto era editado.
    if ((erro as { code?: string }).code === "P2025") return { ok: false, naoEncontrado: true };
    throw erro;
  }
}
