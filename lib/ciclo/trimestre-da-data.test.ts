// Critério [auto] da SPEC-015 sem banco: o trimestre da data de referência (RN19).
import { describe, expect, it } from "vitest";
import { dataValida, temTrimestreDaData, trimestreDaData } from "./trimestre-da-data";

describe("trimestre da data de referência (RN19, SPEC-015)", () => {
  it.each([
    ["2026-11-15", 2026, "Q4"],
    ["2026-03-31", 2026, "Q1"],
    ["2026-04-01", 2026, "Q2"],
    ["2026-09-30", 2026, "Q3"],
    ["2027-01-01", 2027, "Q1"],
  ])("%s é %s %s", (data, ano, trimestre) => {
    expect(trimestreDaData(data)).toEqual({ ano, trimestre });
  });

  it.each(["", "2026-02-30", "15/11/2026", "2026-13-01"])("data inválida: '%s'", (data) => {
    expect(dataValida(data)).toBe(false);
    expect(trimestreDaData(data)).toBeNull();
  });

  it("projeto só entra se tiver o trimestre da data", () => {
    const trimestres = [{ ano: 2026, trimestre: "Q4" }];
    expect(temTrimestreDaData(trimestres, "2026-12-12")).toBe(true);
    expect(temTrimestreDaData(trimestres, "2026-08-10")).toBe(false);
    expect(temTrimestreDaData(trimestres, "2025-12-12")).toBe(false);
    expect(temTrimestreDaData([], "2026-12-12")).toBe(false);
  });
});
