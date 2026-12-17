import type { ReactNode } from "react";
import { verificarUsuario } from "@/lib/acesso";
import { MenuLateral } from "./menu-lateral";

// Estrutura de tela (SPEC-010): menu lateral + conteúdo, em todas as telas depois do login (SPEC-041).
export default async function LayoutDaAplicacao({ children }: { children: ReactNode }) {
  const usuario = await verificarUsuario();
  return (
    <div className="moldura">
      <MenuLateral dono={usuario.perfil === "dono"} />
      <main className="conteudo">{children}</main>
    </div>
  );
}
