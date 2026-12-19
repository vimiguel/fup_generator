// Lista de ciclos (SPEC-043): critérios [auto] 1 a 3, sem banco.
import { describe, expect, it } from "vitest";
import { acoesDoCicloNaLista, DICA_CANVA, SEM_REPORT } from "./lista";

const LINK = "https://www.canva.com/design/DAREPORT/edit";

describe("SPEC-043: acesso ao report de ciclo fechado", () => {
  it("ciclo finalizado com link: Abrir no Canva aponta para o report, com a dica de nova aba", () => {
    const a = acoesDoCicloNaLista({ id: "c1", status: "finalizado", canva_link: LINK });
    expect(a.canva).toEqual({ link: LINK });
    expect(DICA_CANVA).toBe("Abre o report no Canva, em nova aba");
  });

  it("ciclo finalizado sem link: botão desligado com o motivo Report não encontrado", () => {
    const a = acoesDoCicloNaLista({ id: "c1", status: "finalizado", canva_link: null });
    expect(a.canva).toEqual({ motivo: SEM_REPORT });
    expect(SEM_REPORT).toBe("Report não encontrado");
  });

  it("ciclo finalizado: Ver análises leva à tela de ciclo fechado", () => {
    expect(acoesDoCicloNaLista({ id: "c1", status: "finalizado", canva_link: LINK }).destino).toEqual({
      rotulo: "Ver análises",
      href: "/ciclos/c1/fechado",
    });
  });

  it("ciclo aberto: sem Abrir no Canva e Abrir ciclo leva à tela do ciclo", () => {
    expect(acoesDoCicloNaLista({ id: "c2", status: "aberto", canva_link: LINK })).toEqual({
      canva: null,
      destino: { rotulo: "Abrir ciclo", href: "/ciclos/c2" },
    });
  });
});
