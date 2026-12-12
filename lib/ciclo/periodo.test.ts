import { describe, expect, it } from "vitest";
import { periodoDaAnalise, segundaDaSemana } from "./periodo";

describe("SPEC-019: período da análise (RN03)", () => {
  it("sem análise aprovada: de segunda-feira da semana até hoje", () => {
    // Sábado, 12/12/2026, 10h em Brasília.
    expect(periodoDaAnalise(null, new Date("2026-12-12T13:00:00Z"))).toEqual({ inicio: "2026-12-07", fim: "2026-12-12" });
  });
  it("com análise aprovada: começa na data da aprovação (horário de Brasília)", () => {
    // Aprovada em 30/11 às 23h em Brasília (02/12 01h UTC... = 01/12 02h UTC).
    expect(periodoDaAnalise(new Date("2026-12-01T02:00:00Z"), new Date("2026-12-12T13:00:00Z"))).toEqual({
      inicio: "2026-11-30",
      fim: "2026-12-12",
    });
  });
  it("segunda-feira de um domingo é a segunda anterior", () => {
    expect(segundaDaSemana("2026-12-13")).toBe("2026-12-07");
    expect(segundaDaSemana("2026-12-07")).toBe("2026-12-07");
  });
});
