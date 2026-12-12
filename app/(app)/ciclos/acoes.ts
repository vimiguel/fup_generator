"use server";

import { redirect } from "next/navigation";
import { fecharCiclo } from "@/lib/ciclo/fechar";
import { iniciarCiclo } from "@/lib/ciclo/iniciar";

// Iniciar ciclo (SPEC-015): grava e abre a tela do ciclo (SPEC-016).
export async function iniciarCicloAcao(dataReferencia: string, projetoIds: string[]): Promise<{ erro: string }> {
  const r = await iniciarCiclo(dataReferencia, projetoIds);
  if (!r.ok) return { erro: r.erro };
  redirect(`/ciclos/${r.id}?iniciado=${r.projetos}`);
}

// Fechar ciclo e gerar report (SPEC-016): só com todos os projetos com análise aprovada (D7).
export async function fecharCicloAcao(cicloId: string): Promise<{ erro: string }> {
  const r = await fecharCiclo(cicloId);
  if (r === "nao-encontrado") redirect("/ciclos?erro=ciclo-nao-encontrado");
  if (r === "recusado") {
    return { erro: "O ciclo só pode ser fechado quando todos os projetos têm a análise aprovada." };
  }
  redirect(`/ciclos/${cicloId}/fechado`);
}
