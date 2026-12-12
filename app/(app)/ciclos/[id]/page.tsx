import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { podeFecharCiclo, statusDoProjeto, trimestreUsado } from "@/lib/ciclo/ciclo";
import { dataBr } from "@/lib/ciclo/datas";
import { buscarCiclo } from "@/lib/db";
import { TelaCiclo, type ProjetoNaTela } from "./tela-ciclo";

// Tela do ciclo (SPEC-016).
export const metadata: Metadata = { title: "Ciclo de FUP · FUP generator" };
export const dynamic = "force-dynamic";

export default async function Ciclo({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ iniciado?: string }>;
}) {
  const { id } = await params;
  const { iniciado } = await searchParams;
  const ciclo = await buscarCiclo(id);
  if (!ciclo) redirect("/ciclos?erro=ciclo-nao-encontrado");

  const projetos: ProjetoNaTela[] = ciclo.projetos.map((p) => ({
    id: p.id,
    nome: p.nome,
    analista: p.analista_responsavel,
    trimestre: trimestreUsado(p.trimestres, ciclo.data_referencia),
    status: statusDoProjeto(p.analises),
  }));

  return (
    <TelaCiclo
      cicloId={ciclo.id}
      data={dataBr(ciclo.data_referencia)}
      aberto={ciclo.status === "aberto"}
      podeFechar={podeFecharCiclo({ status: ciclo.status, projetos })}
      projetos={projetos}
      iniciados={iniciado && /^\d+$/.test(iniciado) ? Number(iniciado) : undefined}
    />
  );
}
