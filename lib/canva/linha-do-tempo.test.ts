import { describe, expect, it } from "vitest";
import { montarRoadmap } from "../analise/estruturar";
import { linhaDoTempoNoCanva, MAX_EPICOS_POR_PAGINA } from "./linha-do-tempo";

// Área fictícia: 920 px de largura a partir de x=10, linhas de 32 px com 8 px de espaço.
const AREA = { left: 10, top: 100, width: 920, alturaLinha: 32, espaco: 8 };
const epico = (nome: string, prazo_inicio: string | null, prazo_fim: string | null) =>
  ({ nome, prazo_inicio, prazo_fim }) as Parameters<typeof montarRoadmap>[0][number];

describe("linha do tempo em medidas do Canva (SPEC-027, RN26)", () => {
  const roadmap = montarRoadmap(
    [
      epico("Trimestre todo", "2026-10-01", "2026-12-31"),
      epico("Outubro", "2026-10-01", "2026-10-31"),
      epico("Começa antes", "2026-09-01", "2026-11-15"),
      epico("Sem prazo", null, "2026-11-01"),
    ],
    2026,
    "Q4",
    "2026-11-16",
  );
  const linha = linhaDoTempoNoCanva(roadmap, AREA);

  it("mantém a ordem da RN26 (mais curtas primeiro) e uma linha por épico", () => {
    expect(linha.barras.map((b) => b.epico)).toEqual(["Outubro", "Começa antes", "Trimestre todo"]);
    expect(linha.barras.map((b) => b.top)).toEqual([100, 140, 180]);
  });

  it("posiciona início e largura pelo Prazo, cortando no trimestre", () => {
    const [outubro, antes, todo] = linha.barras;
    expect(outubro.left).toBe(10);
    expect(outubro.width).toBeCloseTo(0.33 * 920, 0);
    expect(antes.left).toBe(10); // começa antes do trimestre: barra cortada no início
    expect(todo).toMatchObject({ left: 10, width: 920, height: 32 });
  });

  it("posiciona a marca de hoje e a omite fora do trimestre", () => {
    expect(linha.hoje).toBeCloseTo(10 + 0.505 * 920, 0);
    const foraDoTrimestre = montarRoadmap([epico("A", "2026-10-01", "2026-10-10")], 2026, "Q4", "2027-01-05");
    expect(linhaDoTempoNoCanva(foraDoTrimestre, AREA).hoje).toBeNull();
  });

  it("épico sem início ou fim fica fora das barras", () => {
    expect(roadmap.sem_prazo).toEqual(["Sem prazo"]);
    expect(linha.barras.some((b) => b.epico === "Sem prazo")).toBe(false);
  });

  it(`com mais de ${MAX_EPICOS_POR_PAGINA} épicos, os excedentes ficam de fora e nenhuma barra se sobrepõe`, () => {
    const muitos = Array.from({ length: 12 }, (_, i) =>
      epico(`E${String(i + 1).padStart(2, "0")}`, "2026-10-01", `2026-10-${String(10 + i).padStart(2, "0")}`),
    );
    const l = linhaDoTempoNoCanva(montarRoadmap(muitos, 2026, "Q4", "2026-10-05"), AREA);
    expect(l.barras).toHaveLength(10);
    expect(l.fora).toEqual(["E11", "E12"]);
    for (let i = 1; i < l.barras.length; i++) {
      expect(l.barras[i].top).toBeGreaterThanOrEqual(l.barras[i - 1].top + l.barras[i - 1].height);
    }
  });
});
