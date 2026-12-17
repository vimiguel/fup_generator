"use server";

import { verificarUsuario } from "@/lib/acesso";
import { redirect } from "next/navigation";
import { adicionarTrimestre } from "@/lib/trimestres/salvar";
import { lerTrimestre, type EstadoTrimestre } from "@/lib/trimestres/validar";

// Salva o novo Trimestre do projeto (SPEC-013). Com erro, devolve o que foi digitado (RN07).
export async function salvarNovoTrimestre(
  projetoId: string,
  estado: EstadoTrimestre,
  formulario: FormData,
): Promise<EstadoTrimestre> {
  await verificarUsuario();
  const valores = lerTrimestre(formulario);
  const resultado = await adicionarTrimestre(projetoId, valores);
  if (resultado.ok) redirect(`/projetos/${projetoId}/editar?trimestre=criado`);
  if (resultado.naoEncontrado) redirect("/projetos?erro=nao-encontrado");
  return { valores, erros: resultado.erros, tentativa: estado.tentativa + 1 };
}
