// Formato v2 do conteúdo da Análise (SPEC-020, D3, D13). A v1 (lib/canva/campos.ts) continua legível;
// o preenchimento do roadmap e dos alertas no Canva fica para a Sprint 04.
import type { ConteudoAnalise } from "../canva/campos";

export const VERSAO_FORMATO_CONTEUDO = 2;

export type BarraDoRoadmap = {
  epico: string;
  inicio: string; // AAAA-MM-DD, já cortado nos limites do trimestre
  fim: string;
  /** Posição no trimestre, de 0 (primeiro dia) a 1 (último dia). */
  posicao_inicio: number;
  posicao_fim: number;
};

export type Roadmap = {
  inicio: string; // primeiro dia do trimestre
  fim: string; // último dia do trimestre
  /** Posição da data da geração no trimestre (0 a 1); null se estiver fora dele. */
  hoje: number | null;
  /** RN32: pela data de início (mais cedo primeiro); mesma data, a mais curta primeiro. */
  barras: BarraDoRoadmap[];
  /** Épicos com Prazo sem início ou sem fim: ficam fora das barras (RN23: o LLM aponta). */
  sem_prazo: string[];
};

export type ConteudoAnaliseV2 = Omit<ConteudoAnalise, "backlog" | "destaques" | "proximos_passos"> & {
  /** Escritos pelo redator (SPEC-021); `entrega` é a fonte no pacote, conferida sem LLM (SPEC-022, RN01). */
  destaques: { entrega: string; titulo: string; descricao: string }[];
  proximos_passos: { entrega: string; titulo: string; descricao: string }[];
  roadmap: Roadmap;
  /** RN27: épicos com status Backlog; a descrição é escrita pelo redator (SPEC-021). */
  backlog: { epico: string; descricao: string }[];
  /** Alertas do agente de sinais (SPEC-021). */
  alertas: { entrega: string | null; texto: string }[];
  /** RN01: o que veio vazio do Notion. */
  vazios: string[];
};

const diaIso = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;

/**
 * RN32: barras em cascata, de cima para baixo pela data de início (mais cedo primeiro);
 * com a mesma data de início, a de menor duração primeiro. Empate total: pelo nome.
 */
export function ordenarBarrasRN32<B extends { epico: string; inicio: string; fim: string }>(barras: B[]): B[] {
  return [...barras].sort(
    (a, b) =>
      a.inicio.localeCompare(b.inicio) ||
      diaIso(a.fim) - diaIso(a.inicio) - (diaIso(b.fim) - diaIso(b.inicio)) ||
      a.epico.localeCompare(b.epico, "pt-BR"),
  );
}
