// Critérios [auto] da SPEC-025: bloco da revisão do agente, sem banco e sem internet.
import { describe, expect, it } from "vitest";
import { avisoAntesDeAprovar, montarRevisao, REVISAO_INDISPONIVEL } from "./revisao";

const ajuste = (criticidade: string, onde: string) => ({ criticidade, onde, problema: `p ${onde}`, sugestao: `s ${onde}` });

function revisao(extra: Record<string, unknown> = {}) {
  return {
    versao: 1,
    ajustes: [ajuste("baixa", "b1"), ajuste("alta", "a1"), ajuste("media", "m1"), ajuste("alta", "a2")],
    pontos_de_melhoria: ["Mais objetivo"],
    jogo_politico: ["Evitar 'conferir antes de publicar'"],
    pronta_para_enviar: false,
    pronta_segundo_revisor: false,
    resumo: "Ainda não está pronta.",
    conferencia: { citacoes_sem_fonte: [], secoes_vazias: ["outras_entregas"] },
    custo: { tempo_total_ms: 140_400, tokens: { entrada: 11079, saida: 22535 } },
    ...extra,
  };
}

describe("SPEC-025: revisão do agente", () => {
  it("ajustes saem agrupados na ordem alta, média, baixa", () => {
    const b = montarRevisao(revisao());
    if (!b.disponivel) throw new Error("deveria estar disponível");
    expect(b.grupos.map((g) => g.criticidade)).toEqual(["alta", "media", "baixa"]);
    expect(b.grupos[0].ajustes.map((a) => a.onde)).toEqual(["a1", "a2"]);
    expect(b.conferencia.secoes_vazias).toEqual(["outras_entregas"]);
    expect(b.custo).toContain("140 s");
  });

  it("revisor com 'sim' e citação sem fonte: aparece 'não' com o motivo", () => {
    const b = montarRevisao(
      revisao({
        pronta_segundo_revisor: true,
        pronta_para_enviar: false,
        conferencia: { citacoes_sem_fonte: [{ onde: "destaques[0]", entrega: "Inventada" }], secoes_vazias: [] },
      }),
    );
    if (!b.disponivel) throw new Error("deveria estar disponível");
    expect(b.pronta).toBe(false);
    expect(b.motivo).toContain("citação sem fonte");
  });

  it("revisão sem ajustes e pronta: 'sim' sem lista de ajustes", () => {
    const b = montarRevisao(revisao({ ajustes: [], pronta_para_enviar: true, pronta_segundo_revisor: true }));
    if (!b.disponivel) throw new Error("deveria estar disponível");
    expect(b.pronta).toBe(true);
    expect(b.motivo).toBeNull();
    expect(b.grupos).toEqual([]);
  });

  it("análise sem revisão: aviso de revisão indisponível", () => {
    expect(montarRevisao(null)).toEqual({ disponivel: false, aviso: REVISAO_INDISPONIVEL });
  });

  it("SPEC-026: aviso antes de aprovar cita o motivo", () => {
    expect(avisoAntesDeAprovar(montarRevisao(revisao()))).toBe(
      "O revisor indicou 2 ajustes de criticidade alta. Aprovar mesmo assim?",
    );
    const comCitacao = montarRevisao(
      revisao({ ajustes: [], conferencia: { citacoes_sem_fonte: [{ onde: "destaques[0]", entrega: "X" }], secoes_vazias: [] } }),
    );
    expect(avisoAntesDeAprovar(comCitacao)).toBe("A conferência achou 1 citação sem fonte. Aprovar mesmo assim?");
    expect(avisoAntesDeAprovar(montarRevisao(revisao({ ajustes: [], pronta_para_enviar: true })))).toBeNull();
  });
});
