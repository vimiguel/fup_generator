import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { listarProjetosParaCiclo } from "@/lib/db";
import { NovoCiclo } from "./novo-ciclo";

// Novo ciclo (SPEC-015).
export const metadata: Metadata = { title: "Novo ciclo · FUP generator" };
export const dynamic = "force-dynamic";

const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

export default async function PaginaNovoCiclo() {
  await verificarUsuario();
  return <NovoCiclo projetos={await listarProjetosParaCiclo()} dataInicial={hoje()} />;
}
