import { describe, expect, it } from "vitest";
import { montarRoadmap } from "../analise/estruturar";
import type { ElementoPagina } from "./edicao";
import { ajusteDaLinhaDoTempo, FONTE_NOME_EPICO, fonteDoNomeDoEpico, larguraDoNome, linhaDoTempoNoCanva, MAX_EPICOS_POR_PAGINA, posicaoDoNome } from "./linha-do-tempo";

// Área fictícia: 920 px de largura a partir de x=10, linhas de 32 px com 8 px de espaço.
const AREA = { left: 10, top: 100, width: 920, alturaLinha: 32, espaco: 8 };
const epico = (nome: string, prazo_inicio: string | null, prazo_fim: string | null) =>
  ({ nome, prazo_inicio, prazo_fim }) as Parameters<typeof montarRoadmap>[0][number];

describe("linha do tempo em medidas do Canva (SPEC-027, SPEC-032, RN32)", () => {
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

  it("cascata da RN32 (todos começam em 01/10: o mais curto primeiro) e uma linha por épico", () => {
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

  it("reordena pela RN32 uma análise gravada na ordem antiga (RN26)", () => {
    const antiga = {
      ...roadmap,
      barras: [
        { epico: "Dezembro", inicio: "2026-12-01", fim: "2026-12-10", posicao_inicio: 0.66, posicao_fim: 0.76 },
        { epico: "Outubro", inicio: "2026-10-05", fim: "2026-11-13", posicao_inicio: 0.04, posicao_fim: 0.47 },
      ],
    };
    expect(linhaDoTempoNoCanva(antiga, AREA).barras.map((b) => b.epico)).toEqual(["Outubro", "Dezembro"]);
  });

  it("nome maior que a barra vai à direita; numa barra que termina na borda, vai à esquerda", () => {
    const nome = "Painel de chargebacks";
    expect(posicaoDoNome(nome, { left: 10, width: 500 }, AREA)).toMatchObject({ lado: "dentro", left: 10, width: 500 });
    const curta = posicaoDoNome(nome, { left: 300, width: 40 }, AREA);
    expect(curta).toMatchObject({ lado: "direita", left: 344, width: larguraDoNome(nome) });
    const naBorda = posicaoDoNome(nome, { left: 900, width: 30 }, AREA);
    expect(naBorda.lado).toBe("esquerda");
    expect(naBorda.left + naBorda.width).toBeLessThanOrEqual(900);
  });

  it("ajuste no Canva: 3 épicos usam 3 barras, apagam 7 e levam o pino até a última barra", () => {
    let n = 0;
    const el = (type: string, top: number, left = 10, width = 100, height = 18, children?: ElementoPagina[]): ElementoPagina => ({
      id: `e${++n}`, locator_id: `P-e${n}`, type, top, left, width, height, ...(children ? { children } : {}),
    });
    const barras = Array.from({ length: 10 }, (_, i) => el("group", 100 + i * 40, 10, 100, 32, [el("rect", 100 + i * 40), el("text", 103 + i * 40)]));
    const pino = el("group", 80, 400, 23, 200, [el("line", 150, 300, 175, 2), el("shape", 80, 400, 23, 25), el("rect", 85, 406, 11, 14)]);
    const ops = ajusteDaLinhaDoTempo([...barras, pino], roadmap, AREA);
    expect(ops.filter((o) => o.type === "delete_element")).toHaveLength(7);
    expect(ops.filter((o) => o.type === "replace_text").map((o) => ("text" in o ? o.text : ""))).toEqual(["Outubro", "Começa antes", "Trimestre todo"]);
    const traco = ops.find((o) => o.type === "update_line_properties");
    expect(traco && "end" in traco ? traco.end.top : 0).toBe(180 + 32);
  });
});

describe("SPEC-035: nome de épico longo encolhe a fonte para caber na caixa da barra", () => {
  it("nome que cabe não muda; nome que não cabe recebe fonte menor, nunca abaixo da mínima", () => {
    expect(fonteDoNomeDoEpico("Retentativa inteligente de cobranças recusadas", 420)).toBeNull();
    // Medido no Canva: na caixa de 206 px, este nome (55 caracteres) só cabe em uma linha com fonte 7.
    expect(fonteDoNomeDoEpico("Cobrança automática da mensalidade no cartão de crédito", 206)).toBe(7);
    expect(fonteDoNomeDoEpico("x".repeat(200), 206)).toBe(FONTE_NOME_EPICO.minima);
  });
});
