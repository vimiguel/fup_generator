import type { Metadata } from "next";
import Link from "next/link";
import { listarProjetos } from "@/lib/db";

// Lista de Projetos (SPEC-007). Layout simples: identidade visual fica para a Sprint 02.
export const metadata: Metadata = { title: "Projetos · Gerador de report executivo" };
export const dynamic = "force-dynamic";

const formatoData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function Projetos({
  searchParams,
}: {
  searchParams: Promise<{ criado?: string; atualizado?: string; excluido?: string; erro?: string }>;
}) {
  const { criado, atualizado, excluido, erro } = await searchParams;
  const projetos = await listarProjetos();

  return (
    <main style={{ maxWidth: 880, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <p>
        <Link href="/">Início</Link>
      </p>
      <h1 style={{ fontSize: 24 }}>Projetos</h1>
      {criado && (
        <p role="status" style={{ color: "#067647" }}>
          Projeto cadastrado.
        </p>
      )}
      {atualizado && (
        <p role="status" style={{ color: "#067647" }}>
          Projeto atualizado.
        </p>
      )}
      {excluido && (
        <p role="status" style={{ color: "#067647" }}>
          Projeto excluído.
        </p>
      )}
      {erro === "nao-encontrado" && (
        <p role="alert" style={{ color: "#b42318" }}>
          Projeto não encontrado.
        </p>
      )}
      <p>
        <Link href="/projetos/novo">Novo projeto</Link>
      </p>

      {projetos.length === 0 ? (
        <p>Nenhum projeto cadastrado.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
              <th style={{ padding: 8 }}>Nome</th>
              <th style={{ padding: 8 }}>Analista responsável</th>
              <th style={{ padding: 8 }}>Atualizado em</th>
              <th style={{ padding: 8 }}></th>
            </tr>
          </thead>
          <tbody>
            {projetos.map((p) => (
              <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{p.nome}</td>
                <td style={{ padding: 8 }}>{p.analista_responsavel}</td>
                <td style={{ padding: 8 }}>{formatoData.format(p.atualizado_em)}</td>
                <td style={{ padding: 8 }}>
                  <Link href={`/projetos/${p.id}/editar`}>Editar</Link>
                  {" · "}
                  <Link href={`/projetos/${p.id}/excluir`}>Excluir</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
