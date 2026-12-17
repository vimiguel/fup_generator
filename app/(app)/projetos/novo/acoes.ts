"use server";

import { verificarUsuario } from "@/lib/acesso";
import { redirect } from "next/navigation";
import { cadastrarProjeto } from "@/lib/projetos/cadastrar";
import { lerFormulario, type EstadoFormulario } from "@/lib/projetos/validar";

// Salva o novo Projeto (SPEC-007). Com sucesso, abre a tela do projeto para adicionar trimestres (SPEC-013).
export async function salvarProjeto(estado: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  await verificarUsuario();
  const valores = lerFormulario(formulario);
  const resultado = await cadastrarProjeto(valores);
  if (!resultado.ok) return { valores, erros: resultado.erros, tentativa: estado.tentativa + 1 };
  redirect(`/projetos/${resultado.id}/editar?criado=1`);
}
