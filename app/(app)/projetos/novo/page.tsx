import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { CabecalhoPagina, Cartao } from "@/components/ui";
import { FormularioProjeto } from "../formulario";
import { salvarProjeto } from "./acoes";

// Novo Projeto (SPEC-007), no padrão da SPEC-011.
export const metadata: Metadata = { title: "Novo projeto · FUP generator" };

export default async function NovoProjeto() {
  await verificarUsuario();
  return (
    <>
      <CabecalhoPagina titulo="Novo projeto" subtitulo="Depois de salvar, adicione os trimestres com os links do Notion." />
      <Cartao>
        <FormularioProjeto salvar={salvarProjeto} />
      </Cartao>
    </>
  );
}
