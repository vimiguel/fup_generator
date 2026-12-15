// Geometria do modelo FUP v2 no Canva (SPEC-030), em pixels da página A4 (794 × 1123).
// Um lugar só: o script que monta a v2 usa estas medidas, e a montagem da página (SPEC-031/032) também.
import { MAX_EPICOS_POR_PAGINA, type AreaLinhaDoTempo } from "./linha-do-tempo.ts";
import { LINHAS_ENTREGAS } from "./campos.ts";

export const PAGINA = { largura: 794, altura: 1123 };

/** Faixa livre acima das barras para o pino de hoje (o pino não cobre o nome da 1ª barra). */
export const FAIXA_HOJE = { topo: 319, altura: 26 };

/** Barras de épico: até 10, de cima para baixo (RN32). */
export const AREA_BARRAS: AreaLinhaDoTempo = { left: 80, top: 346, width: 634, alturaLinha: 18, espaco: 2 };

export function topoDaBarra(indice: number): number {
  return AREA_BARRAS.top + indice * (AREA_BARRAS.alturaLinha + AREA_BARRAS.espaco);
}

/** Quadro de entregas: título das colunas e 10 linhas (RN33). */
export const QUADRO = { titulo: 552, primeiraLinha: 570, alturaLinha: 24 };

/** Topo da linha n (1 a 10): célula de selo; o texto fica 6 px abaixo e o separador 4 px acima. */
export function topoDaLinha(n: number): number {
  return QUADRO.primeiraLinha + (n - 1) * QUADRO.alturaLinha;
}

export const COLUNAS_QUADRO = {
  ENTREGA: { left: 80, width: 170 },
  PRIORIDADE: { left: 250, width: 80 },
  STATUS: { left: 330, width: 100 },
  PRAZO: { left: 430, width: 85 },
  REPLANEJAMENTO: { left: 515, width: 100 },
  DATA_ENTREGA: { left: 615, width: 94 },
} as const;

const FIM_DO_QUADRO = topoDaLinha(LINHAS_ENTREGAS) + QUADRO.alturaLinha;

/** Blocos abaixo do quadro: destaques/outras entregas e próximos passos/backlog/links. */
export const BLOCOS = {
  destaques: { topo: FIM_DO_QUADRO + 10, altura: 135 },
  inferiores: { topo: FIM_DO_QUADRO + 10 + 135 + 10, altura: 135 },
};

/** Tudo cabe na página e nada se sobrepõe, no caso cheio (10 épicos e 10 entregas). */
export function conferirGeometria(): string[] {
  const problemas: string[] = [];
  if (MAX_EPICOS_POR_PAGINA !== 10 || LINHAS_ENTREGAS !== 10) problemas.push("o modelo v2 foi medido para 10 épicos e 10 entregas");
  if (FAIXA_HOJE.topo + FAIXA_HOJE.altura > AREA_BARRAS.top) problemas.push("faixa do pino invade as barras");
  const fimBarras = topoDaBarra(MAX_EPICOS_POR_PAGINA - 1) + AREA_BARRAS.alturaLinha;
  if (fimBarras > QUADRO.titulo) problemas.push("barras invadem o quadro de entregas");
  if (QUADRO.titulo + 13 > QUADRO.primeiraLinha - 4) problemas.push("título do quadro invade a 1ª linha");
  if (FIM_DO_QUADRO > BLOCOS.destaques.topo) problemas.push("quadro invade os destaques");
  if (BLOCOS.destaques.topo + BLOCOS.destaques.altura > BLOCOS.inferiores.topo) problemas.push("destaques invadem os blocos de baixo");
  if (BLOCOS.inferiores.topo + BLOCOS.inferiores.altura > PAGINA.altura - 10) problemas.push("blocos de baixo passam do fim da página");
  return problemas;
}
