"use server";

import { verificarUsuario } from "@/lib/acesso";
import { redirect } from "next/navigation";
import { excluirProjeto } from "@/lib/db";

// Exclui o Projeto e suas Análises após a confirmação (SPEC-009, RN08).
export async function confirmarExclusao(id: string) {
  await verificarUsuario();
  const resultado = await excluirProjeto(id);
  redirect(resultado.ok ? "/projetos?excluido=1" : "/projetos?erro=nao-encontrado");
}
