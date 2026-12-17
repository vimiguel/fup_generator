import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabecalhoPagina } from "@/components/ui";
import { listarUsuarios } from "@/lib/db";
import { TelaAcessos } from "./tela-acessos";

export const metadata: Metadata = { title: "Acessos · FUP generator" };

// Página de acessos (SPEC-042): só o dono (RN44). Para os demais, a página não existe.
export default async function Acessos() {
  const usuario = await verificarUsuario();
  if (usuario.perfil !== "dono") notFound();
  const usuarios = await listarUsuarios();
  return (
    <>
      <CabecalhoPagina
        titulo="Acessos"
        subtitulo="Libere o acesso pelo e-mail. A senha é gerada pelo sistema e aparece uma única vez."
      />
      <TelaAcessos
        usuarios={usuarios.map((u) => ({
          email: u.email,
          dono: u.perfil === "dono",
          ativo: u.status === "ativo",
          criado_em: u.criado_em.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }),
        }))}
      />
    </>
  );
}
