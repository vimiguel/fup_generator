// Critérios [auto] da SPEC-039: bloco "O que mudou desde a última FUP", sem banco e sem internet.
import { describe, expect, it } from "vitest";
import { montarComparacao } from "./comparacao";

const ponto = (tipo: string, entrega: string) => ({
  tipo,
  entrega,
  texto: `t ${entrega}`,
});

function comparacao(
  pontos = [
    ponto("atrasou", "A"),
    ponto("sem_atualizacao", ""),
    ponto("parou", "B"),
  ],
) {
  return {
    versao: 1,
    primeira_fup: false,
    fup_anterior: {
      analise_id: "x",
      ciclo_fup_id: "y",
      data_referencia: "2026-12-16",
    },
    diferencas: {},
    texto: {
      resumo: "Resumo.",
      avancos: [{ entrega: "C", texto: "andou" }],
      pontos_de_atencao: pontos,
      novidades: [],
    },
  };
}

describe("SPEC-039: o que mudou desde a última FUP", () => {
  it("pontos de atenção com 'sem atualização' em primeiro, rótulo de negócio e data da FUP anterior", () => {
    const b = montarComparacao(comparacao());
    if (!b || b.primeiraFup) throw new Error("deveria ter comparação");
    expect(b.dataAnterior).toBe("16/12/2026");
    expect(b.atencao.map((a) => a.rotulo)).toEqual([
      "Sem atualização no Notion",
      "Atrasou",
      "Parou",
    ]);
    expect(b.avancos).toHaveLength(1);
    expect(b.novidades).toEqual([]);
  });

  it("primeira FUP traz só o aviso", () => {
    expect(
      montarComparacao({
        versao: 1,
        primeira_fup: true,
        fup_anterior: null,
        diferencas: null,
        texto: null,
      }),
    ).toEqual({ primeiraFup: true });
  });

  it("análise sem comparação não tem bloco", () => {
    expect(montarComparacao(null)).toBeNull();
    expect(montarComparacao(undefined)).toBeNull();
  });

  it("8 pontos de atenção: 4 visíveis e 4 no 'Ver todos'; com 4, nada escondido", () => {
    const oito = Array.from({ length: 8 }, (_, i) => ponto("atrasou", `E${i}`));
    const b = montarComparacao(comparacao(oito));
    if (!b || b.primeiraFup) throw new Error("deveria ter comparação");
    expect(b.atencao).toHaveLength(4);
    expect(b.atencaoMais).toHaveLength(4);
    const quatro = montarComparacao(comparacao(oito.slice(0, 4)));
    if (!quatro || quatro.primeiraFup)
      throw new Error("deveria ter comparação");
    expect(quatro.atencaoMais).toEqual([]);
  });

  it("comparação sem texto do agente e tipo desconhecido", () => {
    const semTexto = montarComparacao({ ...comparacao(), texto: null });
    if (!semTexto || semTexto.primeiraFup)
      throw new Error("deveria ter comparação");
    expect(semTexto.semTexto).toBe(true);
    expect(semTexto.atencao).toEqual([]);
    const estranho = montarComparacao(comparacao([ponto("novo_tipo", "X")]));
    if (!estranho || estranho.primeiraFup)
      throw new Error("deveria ter comparação");
    expect(estranho.atencao[0].rotulo).toBeNull();
  });
});
