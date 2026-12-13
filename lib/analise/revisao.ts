// Bloco "Revisão" da tela (SPEC-025). Só leitura: monta a partir do campo `revisao` gravado (SPEC-022, SPEC-023).
// Fica só na tela de revisão: não vai para o report.

const ORDEM = ["alta", "media", "baixa"] as const;
export type Criticidade = (typeof ORDEM)[number];
export const NOME_CRITICIDADE: Record<Criticidade, string> = { alta: "Alta", media: "Média", baixa: "Baixa" };
export const REVISAO_INDISPONIVEL = "Revisão indisponível: gere de novo";

type Ajuste = { onde: string; problema: string; sugestao: string };

export type BlocoRevisao =
  | { disponivel: false; aviso: string }
  | {
      disponivel: true;
      pronta: boolean;
      /** Quando a conferência sem LLM mudou o "sim" do revisor para "não" (RN01). */
      motivo: string | null;
      resumo: string;
      grupos: { criticidade: Criticidade; nome: string; ajustes: Ajuste[] }[];
      pontos_de_melhoria: string[];
      jogo_politico: string[];
      conferencia: { citacoes_sem_fonte: { onde: string; entrega: string }[]; secoes_vazias: string[] };
      custo: string | null;
    };

type Bruta = {
  ajustes?: ({ criticidade?: string } & Partial<Ajuste>)[];
  pontos_de_melhoria?: string[];
  jogo_politico?: string[];
  pronta_para_enviar?: boolean;
  pronta_segundo_revisor?: boolean;
  resumo?: string;
  conferencia?: { citacoes_sem_fonte?: { onde: string; entrega: string }[]; secoes_vazias?: string[] };
  custo?: { tempo_total_ms?: number; tokens?: { entrada?: number; saida?: number } };
};

const mil = (n: number) => n.toLocaleString("pt-BR");

export function montarRevisao(revisao: unknown): BlocoRevisao {
  const r = revisao as Bruta | null | undefined;
  if (!r || typeof r !== "object" || typeof r.pronta_para_enviar !== "boolean") {
    return { disponivel: false, aviso: REVISAO_INDISPONIVEL };
  }
  const citacoes = r.conferencia?.citacoes_sem_fonte ?? [];
  const secoes = r.conferencia?.secoes_vazias ?? [];
  const revisorDisseSim = r.pronta_segundo_revisor ?? r.pronta_para_enviar;
  // RN01: a conferência prevalece; citação sem fonte tira o "pronta para enviar".
  const pronta = r.pronta_para_enviar && citacoes.length === 0;
  const motivo =
    revisorDisseSim && !pronta && citacoes.length > 0
      ? `O revisor indicou "sim", mas a conferência achou ${citacoes.length} ${citacoes.length === 1 ? "citação sem fonte" : "citações sem fonte"}.`
      : null;
  const grupos = ORDEM.map((c) => ({
    criticidade: c,
    nome: NOME_CRITICIDADE[c],
    ajustes: (r.ajustes ?? [])
      .filter((a) => a.criticidade === c)
      .map((a) => ({ onde: a.onde ?? "", problema: a.problema ?? "", sugestao: a.sugestao ?? "" })),
  })).filter((g) => g.ajustes.length > 0);
  const c = r.custo;
  const custo =
    c?.tempo_total_ms !== undefined
      ? `Geração em ${Math.round(c.tempo_total_ms / 1000)} s · ${mil(c.tokens?.entrada ?? 0)} tokens de entrada e ${mil(c.tokens?.saida ?? 0)} de saída`
      : null;
  return {
    disponivel: true,
    pronta,
    motivo,
    resumo: r.resumo ?? "",
    grupos,
    pontos_de_melhoria: r.pontos_de_melhoria ?? [],
    jogo_politico: r.jogo_politico ?? [],
    conferencia: { citacoes_sem_fonte: citacoes, secoes_vazias: secoes },
    custo,
  };
}

/** SPEC-026: aviso antes de aprovar quando a análise não está pronta (decisão da FTE-008: o analista pode aprovar). */
export function avisoAntesDeAprovar(bloco: BlocoRevisao | null): string | null {
  if (!bloco || !bloco.disponivel || bloco.pronta) return null;
  const partes: string[] = [];
  const altas = bloco.grupos.find((g) => g.criticidade === "alta")?.ajustes.length ?? 0;
  const citacoes = bloco.conferencia.citacoes_sem_fonte.length;
  if (altas > 0) partes.push(`O revisor indicou ${altas} ${altas === 1 ? "ajuste" : "ajustes"} de criticidade alta.`);
  if (citacoes > 0) partes.push(`A conferência achou ${citacoes} ${citacoes === 1 ? "citação sem fonte" : "citações sem fonte"}.`);
  if (partes.length === 0) partes.push("O revisor indicou que a análise não está pronta para enviar.");
  return `${partes.join(" ")} Aprovar mesmo assim?`;
}
