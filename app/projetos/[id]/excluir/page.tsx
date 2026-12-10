import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buscarProjetoParaExcluir } from "@/lib/db";
import { confirmarExclusao } from "./acoes";

// Confirmação de exclusão (SPEC-009): ação destrutiva sempre com confirmação explícita.
export const metadata: Metadata = { title: "Excluir projeto · Gerador de report executivo" };
export const dynamic = "force-dynamic";

export default async function ExcluirProjeto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projeto = await buscarProjetoParaExcluir(id);
  if (!projeto) redirect("/projetos?erro=nao-encontrado");

  const analises = projeto._count.analises;
  const textoAnalises = analises === 1 ? "sua 1 análise" : `suas ${analises} análises`;

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 24 }}>Excluir projeto</h1>
      <p>
        Excluir o projeto <strong>{projeto.nome}</strong> e {textoAnalises}? Não dá para desfazer.
      </p>
      <form action={confirmarExclusao.bind(null, projeto.id)} style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <button
          type="submit"
          style={{ fontSize: 16, padding: "10px 12px", background: "#b42318", color: "#fff", border: "none" }}
        >
          Excluir
        </button>
        <Link href="/projetos">Cancelar</Link>
      </form>
    </main>
  );
}
