import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BotaoLink, Cartao, Selo } from "@/components/ui";
import { dataBr } from "@/lib/ciclo/datas";
import { buscarCiclo } from "@/lib/db";

// Ciclo fechado (SPEC-012, SPEC-016). "Abrir no Canva" segue só visual até a Sprint 04.
export const metadata: Metadata = { title: "Ciclo fechado · FUP generator" };
export const dynamic = "force-dynamic";

export default async function CicloFechado({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ciclo = await buscarCiclo(id);
  if (!ciclo) redirect("/ciclos?erro=ciclo-nao-encontrado");
  if (ciclo.status !== "finalizado") redirect(`/ciclos/${ciclo.id}`);

  return (
    <Cartao className="vazio ciclo-fechado">
      <Selo status="ciclo-finalizado" />
      <h1>Ciclo fechado</h1>
      <p className="texto-apoio">
        As {ciclo.projetos.length} análises aprovadas vão montar o report executivo de {dataBr(ciclo.data_referencia)}.
      </p>
      <div className="formulario-acoes">
        <span className="botao botao-secundario" aria-disabled="true" title="Disponível quando o report for gerado no Canva">
          Abrir no Canva
        </span>
        <BotaoLink href="/ciclos" variante="secundario">
          Voltar aos ciclos
        </BotaoLink>
      </div>
    </Cartao>
  );
}
