"use server";

import { verificarUsuario } from "@/lib/acesso";
import { redirect } from "next/navigation";
import { editarTrimestre } from "@/lib/trimestres/salvar";
import { lerTrimestre, type EstadoTrimestre } from "@/lib/trimestres/validar";

// Salva a edição do Trimestre (SPEC-013). RN18: não depende de ciclo aberto.
export async function salvarEdicaoTrimestre(
  projetoId: string,
  trimestreId: string,
  estado: EstadoTrimestre,
  formulario: FormData,
): Promise<EstadoTrimestre> {
  await verificarUsuario();
  const valores = lerTrimestre(formulario);
  const resultado = await editarTrimestre(projetoId, trimestreId, valores);
  if (resultado.ok) redirect(`/projetos/${projetoId}/editar?trimestre=atualizado`);
  if (resultado.naoEncontrado) redirect(`/projetos/${projetoId}/editar?erro=trimestre-nao-encontrado`);
  return { valores, erros: resultado.erros, tentativa: estado.tentativa + 1 };
}
