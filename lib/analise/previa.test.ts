// Critérios [auto] da SPEC-024: prévia da análise no formato do report, sem banco e sem internet.
import { describe, expect, it } from "vitest";
import { DESTINO_ROADMAP, montarPrevia, NOTA_SEM_LINHA } from "./previa";

const entrega = (n: number) => ({
  entrega: `Entrega ${n}`,
  prioridade: "Alta",
  status: "Em andamento",
  prazo: "10/12/2026",
  replanejamento: "",
  data_entrega: "",
});

function conteudo(extra: Record<string, unknown> = {}) {
  return {
    cabecalho: {
      projeto: "Antifraude",
      atualizado_em: "12/12/2026",
      analista: "Bruna",
      krs: ["KR 1"],
      foco: "",
      prioridades: ["P1"],
      stakeholders: [{ papel: "PMO", nome: "Bruno" }],
      meses: ["Outubro", "Novembro", "Dezembro"],
    },
    entregas: [entrega(1), entrega(2), entrega(3)],
    destaques: [
      { entrega: "Entrega 1", titulo: "D1", descricao: "um" },
      { entrega: "Entrega 2", titulo: "D2", descricao: "dois" },
    ],
    outras_entregas: ["Outra"],
    proximos_passos: [{ entrega: "Entrega 3", titulo: "P1", descricao: "passo" }],
    backlog: [{ epico: "Bureau", descricao: "integração" }],
    links: [{ titulo: "Notion", url: "https://notion.so/x" }],
    roadmap: {
      inicio: "2026-10-01",
      fim: "2026-12-31",
      hoje: 0.79,
      barras: [
        { epico: "Curto", inicio: "2026-11-01", fim: "2026-11-30", posicao_inicio: 0.33, posicao_fim: 0.66 },
        { epico: "Longo", inicio: "2026-10-01", fim: "2026-12-31", posicao_inicio: 0, posicao_fim: 1 },
      ],
      sem_prazo: ["Sem fim"],
    },
    alertas: [{ entrega: "Entrega 2", texto: "Sem atualização no período" }],
    vazios: [],
    ...extra,
  };
}

describe("SPEC-024: prévia no formato do report", () => {
  it("cada bloco traz o campo do Canva e a posição", () => {
    const p = montarPrevia(conteudo());
    expect(p.destaques[1]).toMatchObject({ destino: "DESTAQUES · linha 2", texto: "D2: dois" });
    expect(p.entregas[2].destino).toBe("E3");
    expect(p.cabecalho.find((i) => i.rotulo === "Projeto")?.destino).toBe("PROJETO_NOME");
    expect(p.proximos_passos[0].destino).toBe("PROXIMOS_PASSOS · linha 1");
    expect(p.formatoAntigo).toBe(false);
  });

  it("campo vazio aparece marcado como vazio, não com '-'", () => {
    const p = montarPrevia(conteudo({ outras_entregas: [] }));
    const foco = p.cabecalho.find((i) => i.rotulo === "Foco")!;
    expect(foco).toMatchObject({ vazio: true, texto: "", destino: "FOCO" });
    expect(p.outras_entregas).toEqual([{ rotulo: "Outra entrega", texto: "", destino: "OUTRAS_ENTREGAS", vazio: true }]);
    expect(p.entregas[0].colunas.find((c) => c.nome === "Replanejado para")).toMatchObject({ vazio: true, texto: "" });
  });

  it("alertas e vazios ficam só na conferência, sem destino no Canva", () => {
    const p = montarPrevia(conteudo(), ["Card 'wdwd' sem Evolução"]);
    expect(p.conferencia.alertas).toEqual([{ entrega: "Entrega 2", texto: "Sem atualização no período" }]);
    expect(p.conferencia.vazios).toEqual(["Card 'wdwd' sem Evolução"]);
    expect(p.conferencia.semCor).toEqual([]);
    expect(p.conferencia.nomesLongos).toEqual([]);
    const destinos = JSON.stringify(p).match(/"destino":"[^"]*"/g) ?? [];
    expect(destinos.some((d) => d.includes("Sem atualização"))).toBe(false);
  });

  it("roadmap sai na ordem da RN32 (cascata), com início, fim, hoje e o destino", () => {
    const p = montarPrevia(conteudo());
    expect(p.roadmap?.barras.map((b) => b.epico)).toEqual(["Longo", "Curto"]);
    expect(p.roadmap).toMatchObject({ hoje: 0.79, destino: DESTINO_ROADMAP, sem_prazo: ["Sem fim"] });
    expect(p.roadmap?.barras[1]).toMatchObject({ inicio: "2026-11-01", fim: "2026-11-30" });
    expect(p.conferencia.epicosFora).toEqual([]);
  });

  it("11 entregas: todas aparecem; E1 a E10 com destino, a 11ª sem linha no modelo", () => {
    const p = montarPrevia(conteudo({ entregas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(entrega) }));
    expect(p.entregas).toHaveLength(11);
    expect(p.entregas.slice(0, 10).map((e) => e.destino)).toEqual(["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9", "E10"]);
    expect(p.entregas[10]).toMatchObject({ destino: null, nota: NOTA_SEM_LINHA });
    expect(p.entregas[10].colunas[0].texto).toBe("Entrega 11");
  });

  it("conteúdo v1 (sem roadmap e alertas) é marcado como formato antigo", () => {
    const v1: Record<string, unknown> = conteudo({ backlog: ["Épico antigo"] });
    delete v1.roadmap;
    delete v1.alertas;
    const p = montarPrevia(v1);
    expect(p.formatoAntigo).toBe(true);
    expect(p.roadmap).toBeNull();
    expect(p.backlog[0].texto).toBe("Épico antigo");
  });
  it("SPEC-029: avisa os valores de Prioridade/Status sem cor no Canva", () => {
    const p = montarPrevia({ entregas: [{ entrega: "A", prioridade: "Crítica", status: "Cancelado" }] });
    expect(p.conferencia.semCor).toEqual(["Cancelado"]);
  });
  it("SPEC-033: avisa só o nome de entrega que não cabe nem com a fonte reduzida (mais de 90)", () => {
    const longo = "Fila de análise manual para toda a equipe de risco, com triagem automática e painel de acompanhamento diário";
    const p = montarPrevia({ entregas: [{ entrega: longo }, { entrega: "Fila de análise manual para toda a equipe" }] });
    expect(p.conferencia.nomesLongos).toEqual([longo]);
  });
});
