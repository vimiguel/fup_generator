import type { ReactNode } from "react";
import { MenuLateral } from "./menu-lateral";

// Estrutura de tela (SPEC-010): menu lateral + conteúdo, em todas as telas depois da senha.
export default function LayoutDaAplicacao({ children }: { children: ReactNode }) {
  return (
    <div className="moldura">
      <MenuLateral />
      <main className="conteudo">{children}</main>
    </div>
  );
}
