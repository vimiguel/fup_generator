import type { Metadata } from "next";
import { listarProjetosParaCiclo } from "@/lib/db";
import { Jornada } from "./jornada";

// Ciclos de FUP (SPEC-012, SPEC-015): Novo ciclo grava no banco; lista e revisão seguem com exemplos até a SPEC-016.
export const metadata: Metadata = { title: "Ciclos de FUP · FUP generator" };
export const dynamic = "force-dynamic";

const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

export default async function Ciclos({ searchParams }: { searchParams: Promise<{ iniciado?: string }> }) {
  const { iniciado } = await searchParams;
  const projetos = await listarProjetosParaCiclo();
  const iniciados = iniciado && /^\d+$/.test(iniciado) ? Number(iniciado) : undefined;
  return <Jornada projetos={projetos} dataInicial={hoje()} iniciados={iniciados} />;
}
