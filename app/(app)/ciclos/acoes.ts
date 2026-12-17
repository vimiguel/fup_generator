"use server";

import { verificarUsuario } from "@/lib/acesso";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { aprovarAnalise, desfazerAprovacao } from "@/lib/ciclo/aprovar";
import { fecharCiclo } from "@/lib/ciclo/fechar";
import { motivoParaNaoFechar, statusDoProjeto } from "@/lib/ciclo/ciclo";
import { buscarCiclo } from "@/lib/db";
import { iniciarCiclo } from "@/lib/ciclo/iniciar";
import { lerNotionNoCiclo } from "@/lib/ciclo/ler-notion";

// Iniciar ciclo (SPEC-015): grava e abre a tela do ciclo (SPEC-016).
export async function iniciarCicloAcao(dataReferencia: string, projetoIds: string[]): Promise<{ erro: string }> {
  await verificarUsuario();
  const r = await iniciarCiclo(dataReferencia, projetoIds);
  if (!r.ok) return { erro: r.erro };
  redirect(`/ciclos/${r.id}?iniciado=${r.projetos}`);
}

// Fechar ciclo (SPEC-016, SPEC-035): só com todos os projetos aprovados (D7) e o report gerado (RN34).
export async function fecharCicloAcao(cicloId: string): Promise<{ erro: string }> {
  await verificarUsuario();
  const r = await fecharCiclo(cicloId);
  if (r === "nao-encontrado") redirect("/ciclos?erro=ciclo-nao-encontrado");
  if (r === "recusado") {
    const ciclo = await buscarCiclo(cicloId);
    const motivo =
      ciclo &&
      motivoParaNaoFechar({
        status: ciclo.status,
        canva_link: ciclo.canva_link,
        projetos: ciclo.projetos.map((p) => ({ status: statusDoProjeto(p.analises) })),
      });
    return { erro: motivo ?? "O ciclo não pôde ser fechado. Atualize a página e tente de novo." };
  }
  redirect(`/ciclos/${cicloId}/fechado`);
}

// Ler o Notion do projeto no ciclo e guardar o pacote (SPEC-019).
export async function lerNotionAcao(cicloId: string, projetoId: string): Promise<{ erro?: string }> {
  await verificarUsuario();
  const r = await lerNotionNoCiclo(cicloId, projetoId);
  if (!r.ok) return { erro: r.erro };
  revalidatePath(`/ciclos/${cicloId}`);
  return {};
}

// Aprovar e desfazer a aprovação da análise (SPEC-026).
export async function aprovarAcao(cicloId: string, projetoId: string): Promise<{ erro?: string }> {
  await verificarUsuario();
  const r = await aprovarAnalise(cicloId, projetoId);
  revalidatePath(`/ciclos/${cicloId}`);
  return r.ok ? {} : { erro: r.erro };
}

export async function desfazerAprovacaoAcao(cicloId: string, projetoId: string): Promise<{ erro?: string }> {
  await verificarUsuario();
  const r = await desfazerAprovacao(cicloId, projetoId);
  revalidatePath(`/ciclos/${cicloId}`);
  return r.ok ? {} : { erro: r.erro };
}
