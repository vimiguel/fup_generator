// Itens do menu lateral (SPEC-010). "Acessos" só para o dono (SPEC-042, RN44).
export function itensDoMenu(dono: boolean) {
  return [
    { href: "/ciclos", rotulo: "Ciclos de FUP" },
    { href: "/projetos", rotulo: "Projetos" },
    ...(dono ? [{ href: "/acessos", rotulo: "Acessos" }] : []),
  ];
}
