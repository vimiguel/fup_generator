import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CabecalhoPagina, Cartao } from "@/components/ui";
import { buscarProjeto } from "@/lib/db";
import { FormularioTrimestre } from "../formulario";
import { salvarNovoTrimestre } from "./acoes";

// Adicionar trimestre ao projeto (SPEC-013).
export const metadata: Metadata = { title: "Adicionar trimestre · FUP generator" };
export const dynamic = "force-dynamic";

export default async function NovoTrimestre({ params }: { params: Promise<{ id: string }> }) {
  await verificarUsuario();
  const { id } = await params;
  const projeto = await buscarProjeto(id);
  if (!projeto) redirect("/projetos?erro=nao-encontrado");

  return (
    <>
      <CabecalhoPagina
        titulo="Adicionar trimestre"
        subtitulo={`${projeto.nome} · Cole os links do Notion: a aplicação extrai e guarda só os IDs.`}
      />
      <Cartao>
        <FormularioTrimestre salvar={salvarNovoTrimestre.bind(null, projeto.id)} voltar={`/projetos/${projeto.id}/editar`} />
      </Cartao>
    </>
  );
}
