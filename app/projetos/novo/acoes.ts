"use server";

import { redirect } from "next/navigation";
import { cadastrarProjeto } from "@/lib/projetos/cadastrar";
import { lerFormulario, type ErrosFormulario, type ValoresFormulario } from "@/lib/projetos/validar";

export type EstadoFormulario = { valores: ValoresFormulario; erros: ErrosFormulario; tentativa: number };

// Salva o novo Projeto (SPEC-007). Com erro, devolve o que foi digitado para o formulário (RN07).
export async function salvarProjeto(estado: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const valores = lerFormulario(formulario);
  const resultado = await cadastrarProjeto(valores);
  if (!resultado.ok) return { valores, erros: resultado.erros, tentativa: estado.tentativa + 1 };
  redirect("/projetos?criado=1");
}
