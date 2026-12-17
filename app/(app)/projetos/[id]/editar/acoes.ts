"use server";

import { verificarUsuario } from "@/lib/acesso";
import { redirect } from "next/navigation";
import { editarProjeto } from "@/lib/projetos/editar";
import { lerFormulario, type EstadoFormulario } from "@/lib/projetos/validar";

// Salva a edição do Projeto (SPEC-008). Com erro, devolve o que foi digitado para o formulário.
export async function salvarEdicao(
  id: string,
  estado: EstadoFormulario,
  formulario: FormData,
): Promise<EstadoFormulario> {
  await verificarUsuario();
  const valores = lerFormulario(formulario);
  const resultado = await editarProjeto(id, valores);
  if (resultado.ok) redirect("/projetos?atualizado=1");
  if (resultado.naoEncontrado) redirect("/projetos?erro=nao-encontrado");
  return { valores, erros: resultado.erros, tentativa: estado.tentativa + 1 };
}
