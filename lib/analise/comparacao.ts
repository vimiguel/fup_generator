// Bloco "O que mudou desde a última FUP" (SPEC-039). Só leitura, sem LLM: monta a partir do
// campo `comparacao` gravado na geração (SPEC-037, SPEC-038). Fica só no app (RN39).
import { dataBr } from "../ciclo/datas";
import type { Pacote } from "../notion/pacote";

/** SPEC-039: quantos pontos de atenção ficam visíveis antes do "Ver todos". */
export const ATENCAO_VISIVEIS = 4;

const ROTULO_ATENCAO: Record<string, string> = {
  sem_atualizacao: "Sem atualização no Notion",
  entrega_reaberta: "Entrega reaberta",
  replanejou_de_novo: "Replanejou de novo",
  parou: "Parou",
  atrasou: "Atrasou",
  replanejamento_passa_do_mes: "Replanejamento passa do mês",
  proximo_passo_sem_avanco: "Próximo passo sem avanço",
  sem_card: "Sem card",
};

export type ItemMudou = {
  rotulo: string | null;
  entrega: string;
  texto: string;
};

export type BlocoComparacao =
  | { primeiraFup: true }
  | {
      primeiraFup: false;
      /** RN37: data de referência da FUP anterior usada na comparação. */
      dataAnterior: string | null;
      /** Comparação gravada sem o texto do agente (gerada antes da SPEC-038). */
      semTexto: boolean;
      resumo: string;
      /** Os primeiros pontos de atenção, visíveis de início. */
      atencao: ItemMudou[];
      /** O resto, aberto pelo botão "Ver todos (+N)". */
      atencaoMais: ItemMudou[];
      avancos: ItemMudou[];
      novidades: ItemMudou[];
      /** SPEC-044, RN46: nomes das entregas fora desta FUP por já terem sido comunicadas como Entregue. */
      jaComunicadas: string[];
    };

type Item = { tipo?: string; entrega?: string; texto?: string };
type Bruta = {
  primeira_fup?: boolean;
  fup_anterior?: { data_referencia?: string } | null;
  texto?: {
    resumo?: string;
    avancos?: Item[];
    pontos_de_atencao?: Item[];
    novidades?: Item[];
  } | null;
};

const item = (i: Item, comRotulo = false): ItemMudou => ({
  rotulo: comRotulo ? (ROTULO_ATENCAO[i.tipo ?? ""] ?? null) : null,
  entrega: (i.entrega ?? "").trim(),
  texto: (i.texto ?? "").trim(),
});

/** Sem `comparacao` (análise antiga): null, e a tela fica sem o bloco. `pacote`: o da mesma análise. */
export function montarComparacao(comparacao: unknown, pacote?: unknown): BlocoComparacao | null {
  const c = comparacao as Bruta | null | undefined;
  if (!c || typeof c !== "object") return null;
  if (c.primeira_fup) return { primeiraFup: true };
  const data = c.fup_anterior?.data_referencia;
  const t = c.texto;
  const pontos = t?.pontos_de_atencao ?? [];
  // "Sem atualização no Notion" sempre em primeiro, em destaque.
  const atencao = [
    ...pontos.filter((p) => p.tipo === "sem_atualizacao"),
    ...pontos.filter((p) => p.tipo !== "sem_atualizacao"),
  ].map((p) => item(p, true));
  return {
    primeiraFup: false,
    dataAnterior: data ? dataBr(data) : null,
    semTexto: !t,
    resumo: (t?.resumo ?? "").trim(),
    atencao: atencao.slice(0, ATENCAO_VISIVEIS),
    atencaoMais: atencao.slice(ATENCAO_VISIVEIS),
    avancos: (t?.avancos ?? []).map((a) => item(a)),
    novidades: (t?.novidades ?? []).map((n) => item(n)),
    jaComunicadas: ((pacote as Partial<Pacote> | null | undefined)?.ja_comunicadas ?? []).map((e) => e.nome),
  };
}

export type EtiquetaCiclo = { texto: string; tipo: "sem-atualizacao" | "atencao" | "avanco" };

const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/**
 * SPEC-040: etiqueta curta na lista de projetos do ciclo. "Sem atualização" vence; depois a contagem
 * de pontos de atenção; sem atenção, os avanços. Primeira FUP, análise antiga ou sem texto: sem etiqueta.
 */
export function etiquetaDoCiclo(bloco: BlocoComparacao | null): EtiquetaCiclo | null {
  if (!bloco || bloco.primeiraFup || bloco.semTexto) return null;
  const atencao = [...bloco.atencao, ...bloco.atencaoMais];
  if (atencao.some((a) => a.rotulo === ROTULO_ATENCAO.sem_atualizacao)) return { texto: "Sem atualização", tipo: "sem-atualizacao" };
  if (atencao.length > 0) return { texto: contar(atencao.length, "ponto de atenção", "pontos de atenção"), tipo: "atencao" };
  if (bloco.avancos.length > 0) return { texto: contar(bloco.avancos.length, "avanço", "avanços"), tipo: "avanco" };
  return null;
}
