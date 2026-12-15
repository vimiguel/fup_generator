import { describe, expect, it } from "vitest";
import { conferirGeometria, topoDaBarra, topoDaLinha } from "./modelo-v2";

describe("geometria do modelo FUP v2 (SPEC-030)", () => {
  it("10 épicos e 10 entregas cabem na página, sem sobrepor", () => {
    expect(conferirGeometria()).toEqual([]);
  });

  it("barras e linhas descem em passos iguais", () => {
    expect(topoDaBarra(1) - topoDaBarra(0)).toBe(20);
    expect(topoDaLinha(10) - topoDaLinha(9)).toBe(24);
  });
});
