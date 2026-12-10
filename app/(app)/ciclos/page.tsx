import type { Metadata } from "next";
import { listarProjetos } from "@/lib/db";
import { Jornada } from "./jornada";

// Ciclos de FUP (SPEC-012): jornada com dados de exemplo; projetos reais só para leitura.
export const metadata: Metadata = { title: "Ciclos de FUP · FUP generator" };
export const dynamic = "force-dynamic";

const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

export default async function Ciclos() {
  const projetos = await listarProjetos();
  return <Jornada projetos={projetos} dataInicial={hoje()} />;
}
