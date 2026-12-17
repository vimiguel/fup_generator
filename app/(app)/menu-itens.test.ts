import { describe, expect, it } from "vitest";
import { itensDoMenu } from "./menu-itens";

// SPEC-042 [auto]: o menu só mostra "Acessos" para o dono (RN44).
describe("menu lateral", () => {
  it("coordenador não vê Acessos", () => {
    expect(itensDoMenu(false).map((i) => i.rotulo)).not.toContain("Acessos");
  });
  it("dono vê Acessos", () => {
    expect(itensDoMenu(true).map((i) => i.href)).toContain("/acessos");
  });
});
