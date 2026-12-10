import type { Metadata } from "next";
import Link from "next/link";
import { FormularioProjeto } from "../formulario";
import { salvarProjeto } from "./acoes";

// Novo Projeto (SPEC-007).
export const metadata: Metadata = { title: "Novo projeto · Gerador de report executivo" };

export default function NovoProjeto() {
  return (
    <main style={{ maxWidth: 640, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <p>
        <Link href="/projetos">Voltar para Projetos</Link>
      </p>
      <h1 style={{ fontSize: 24 }}>Novo projeto</h1>
      <FormularioProjeto salvar={salvarProjeto} />
    </main>
  );
}
