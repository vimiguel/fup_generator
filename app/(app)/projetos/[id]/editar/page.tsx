import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CabecalhoPagina, Cartao } from "@/components/ui";
import { buscarProjeto } from "@/lib/db";
import { valoresDoProjeto } from "@/lib/projetos/validar";
import { FormularioProjeto } from "../../formulario";
import { salvarEdicao } from "./acoes";

// Editar Projeto (SPEC-008), no padrão da SPEC-011.
export const metadata: Metadata = { title: "Editar projeto · FUP generator" };
export const dynamic = "force-dynamic";

export default async function EditarProjeto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projeto = await buscarProjeto(id);
  if (!projeto) redirect("/projetos?erro=nao-encontrado");

  return (
    <>
      <CabecalhoPagina titulo="Editar projeto" subtitulo={projeto.nome} />
      <Cartao>
        <FormularioProjeto salvar={salvarEdicao.bind(null, projeto.id)} valoresIniciais={valoresDoProjeto(projeto)} />
      </Cartao>
    </>
  );
}
