import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buscarProjeto } from "@/lib/db";
import { valoresDoProjeto } from "@/lib/projetos/validar";
import { FormularioProjeto } from "../../formulario";
import { salvarEdicao } from "./acoes";

// Editar Projeto (SPEC-008).
export const metadata: Metadata = { title: "Editar projeto · Gerador de report executivo" };
export const dynamic = "force-dynamic";

export default async function EditarProjeto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projeto = await buscarProjeto(id);
  if (!projeto) redirect("/projetos?erro=nao-encontrado");

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <p>
        <Link href="/projetos">Voltar para Projetos</Link>
      </p>
      <h1 style={{ fontSize: 24 }}>Editar projeto</h1>
      <FormularioProjeto salvar={salvarEdicao.bind(null, projeto.id)} valoresIniciais={valoresDoProjeto(projeto)} />
    </main>
  );
}
