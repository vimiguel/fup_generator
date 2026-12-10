// Regras do ciclo de FUP usadas pelas telas da SPEC-012 (dados só na tela, sem banco).

/** Status da Análise (D7). "gerando" é só estado visual da tela (PMO, FTE-003). */
export type StatusAnalise = "rascunho" | "aprovada" | "gerando";
export type StatusCiclo = "aberto" | "finalizado";

export type ConteudoExemplo = {
  o_que_mudou: string[];
  destaques: string[];
  entregas: { entrega: string; status: string; prazo: string; mudanca: string }[];
  proximos_passos: string[];
  backlog: string[];
};

export type AnaliseNaTela = {
  projetoId: string;
  projeto: string;
  analista: string;
  status: StatusAnalise;
  conteudo: ConteudoExemplo;
};

export type CicloNaTela = {
  id: string;
  dataReferencia: string; // dd/mm/aaaa
  status: StatusCiclo;
  analises: AnaliseNaTela[];
};

export function contarAprovadas(ciclo: CicloNaTela): number {
  return ciclo.analises.filter((a) => a.status === "aprovada").length;
}

// D7: um ciclo só é finalizado quando todos os seus projetos têm análise aprovada.
export function podeFecharCiclo(ciclo: CicloNaTela): boolean {
  return ciclo.status === "aberto" && ciclo.analises.length > 0 && contarAprovadas(ciclo) === ciclo.analises.length;
}

export function fecharCiclo(ciclo: CicloNaTela): CicloNaTela {
  if (!podeFecharCiclo(ciclo)) throw new Error("O ciclo só pode ser fechado com todas as análises aprovadas.");
  return { ...ciclo, status: "finalizado" };
}

function mudarStatus(ciclo: CicloNaTela, projetoId: string, de: StatusAnalise, para: StatusAnalise): CicloNaTela {
  // RN11: ciclo finalizado não é reaberto; nada muda nas suas análises.
  if (ciclo.status === "finalizado") throw new Error("Ciclo finalizado não pode ser alterado.");
  return {
    ...ciclo,
    analises: ciclo.analises.map((a) => {
      if (a.projetoId !== projetoId) return a;
      if (a.status !== de) throw new Error(`A análise de ${a.projeto} não está em "${de}".`);
      return { ...a, status: para };
    }),
  };
}

export const aprovar = (ciclo: CicloNaTela, projetoId: string) => mudarStatus(ciclo, projetoId, "rascunho", "aprovada");

// RN11: desfazer a aprovação volta a análise para rascunho ("Para revisar").
export const desfazerAprovacao = (ciclo: CicloNaTela, projetoId: string) =>
  mudarStatus(ciclo, projetoId, "aprovada", "rascunho");

/** Refazer: a análise fica "Gerando…" e depois volta a rascunho (concluirGeracao). */
export const refazer = (ciclo: CicloNaTela, projetoId: string) => mudarStatus(ciclo, projetoId, "rascunho", "gerando");

export function concluirGeracao(ciclo: CicloNaTela, projetoIds: string[]): CicloNaTela {
  return {
    ...ciclo,
    analises: ciclo.analises.map((a) =>
      projetoIds.includes(a.projetoId) && a.status === "gerando" ? { ...a, status: "rascunho" } : a,
    ),
  };
}
