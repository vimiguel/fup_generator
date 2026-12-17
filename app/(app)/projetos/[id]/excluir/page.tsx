import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Botao, BotaoLink, CabecalhoPagina, Cartao } from "@/components/ui";
import { buscarProjetoParaExcluir } from "@/lib/db";
import { confirmarExclusao } from "./acoes";

// Confirmação de exclusão (SPEC-009, RN08): ação destrutiva sempre com confirmação explícita. Padrão da SPEC-011.
export const metadata: Metadata = { title: "Excluir projeto · FUP generator" };
export const dynamic = "force-dynamic";

export default async function ExcluirProjeto({ params }: { params: Promise<{ id: string }> }) {
  await verificarUsuario();
  const { id } = await params;
  const projeto = await buscarProjetoParaExcluir(id);
  if (!projeto) redirect("/projetos?erro=nao-encontrado");

  const analises = projeto._count.analises;
  const textoAnalises = analises === 1 ? "sua 1 análise" : `suas ${analises} análises`;

  return (
    <>
      <CabecalhoPagina titulo="Excluir projeto" />
      <Cartao className="vazio">
        <p>
          Excluir o projeto <strong>{projeto.nome}</strong> e {textoAnalises}? Não dá para desfazer.
        </p>
        <form action={confirmarExclusao.bind(null, projeto.id)} className="formulario-acoes">
          <Botao type="submit" variante="destrutivo">
            Excluir
          </Botao>
          <BotaoLink href="/projetos" variante="secundario">
            Cancelar
          </BotaoLink>
        </form>
      </Cartao>
    </>
  );
}
