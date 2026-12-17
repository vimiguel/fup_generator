"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { itensDoMenu } from "./menu-itens";

// Menu lateral (SPEC-010): destaca o item da tela atual. "Acessos" só para o dono (SPEC-042).
export function MenuLateral({ dono }: { dono: boolean }) {
  const caminho = usePathname();
  return (
    <nav className="menu" aria-label="Menu principal">
      <div className="menu-marca">FUP generator</div>
      <div className="menu-itens">
        {itensDoMenu(dono).map(({ href, rotulo }) => {
          const atual = caminho === href || caminho.startsWith(`${href}/`);
          return (
            <Link key={href} href={href} className="menu-item" aria-current={atual ? "page" : undefined}>
              {rotulo}
            </Link>
          );
        })}
      </div>
      <form method="post" action="/sair" className="menu-sair">
        <button type="submit">Sair</button>
      </form>
    </nav>
  );
}
