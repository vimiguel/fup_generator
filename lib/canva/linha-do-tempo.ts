// Linha do tempo dos épicos em medidas do Canva (SPEC-027, RN26). Sem LLM: parte do Roadmap da Análise v2,
// que já traz as barras cortadas no trimestre, mais curtas primeiro, e a posição de hoje (0 a 1).
import type { Roadmap } from "../analise/conteudo";

/** Máximo de épicos por página (decisão do PMO, 14/12/2026). */
export const MAX_EPICOS_POR_PAGINA = 10;

/** Área da linha do tempo na página do modelo, em pixels do Canva. */
export type AreaLinhaDoTempo = { left: number; top: number; width: number; alturaLinha: number; espaco: number };

export type BarraNoCanva = { epico: string; left: number; top: number; width: number; height: number };

export type LinhaDoTempoNoCanva = {
  barras: BarraNoCanva[];
  /** Posição horizontal da marca de hoje; null quando hoje está fora do trimestre. */
  hoje: number | null;
  /** Épicos que passaram do máximo da página e ficaram de fora. */
  fora: string[];
};

const px = (n: number) => Math.round(n * 10) / 10;

export function linhaDoTempoNoCanva(roadmap: Roadmap, area: AreaLinhaDoTempo): LinhaDoTempoNoCanva {
  const naPagina = roadmap.barras.slice(0, MAX_EPICOS_POR_PAGINA);
  return {
    barras: naPagina.map((b, i) => ({
      epico: b.epico,
      left: px(area.left + b.posicao_inicio * area.width),
      top: px(area.top + i * (area.alturaLinha + area.espaco)),
      width: px(Math.max(0, b.posicao_fim - b.posicao_inicio) * area.width),
      height: area.alturaLinha,
    })),
    hoje: roadmap.hoje === null ? null : px(area.left + roadmap.hoje * area.width),
    fora: roadmap.barras.slice(MAX_EPICOS_POR_PAGINA).map((b) => b.epico),
  };
}
