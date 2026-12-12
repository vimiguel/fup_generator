"use server";

import { redirect } from "next/navigation";
import { iniciarCiclo } from "@/lib/ciclo/iniciar";

// Iniciar ciclo (SPEC-015). Até a SPEC-016, volta à lista de ciclos com o aviso.
export async function iniciarCicloAcao(dataReferencia: string, projetoIds: string[]): Promise<{ erro: string }> {
  const r = await iniciarCiclo(dataReferencia, projetoIds);
  if (!r.ok) return { erro: r.erro };
  redirect(`/ciclos?iniciado=${r.projetos}`);
}
