import type { Metadata } from "next";
import { CabecalhoPagina, Cartao } from "@/components/ui";
import { FormularioProjeto } from "../formulario";
import { salvarProjeto } from "./acoes";

// Novo Projeto (SPEC-007), no padrão da SPEC-011.
export const metadata: Metadata = { title: "Novo projeto · FUP generator" };

export default function NovoProjeto() {
  return (
    <>
      <CabecalhoPagina titulo="Novo projeto" subtitulo="Cole os links do Notion: a aplicação extrai e guarda só os IDs." />
      <Cartao>
        <FormularioProjeto salvar={salvarProjeto} />
      </Cartao>
    </>
  );
}
