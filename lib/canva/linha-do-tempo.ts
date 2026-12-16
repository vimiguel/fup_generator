// Linha do tempo dos épicos em medidas do Canva (SPEC-027, SPEC-032, RN32). Sem LLM: parte do Roadmap da
// Análise v2 (barras já cortadas no trimestre e a posição de hoje, de 0 a 1).
import { ordenarBarrasRN32, type Roadmap } from "../analise/conteudo.ts";
import type { ElementoPagina, OperacaoEdicao } from "./edicao.ts";

/** Máximo de épicos por página (decisão do PMO, 14/12/2026). */
export const MAX_EPICOS_POR_PAGINA = 10;

/** Área da linha do tempo na página do modelo, em pixels do Canva. */
export type AreaLinhaDoTempo = { left: number; top: number; width: number; alturaLinha: number; espaco: number };

/** Onde vai o nome do épico: dentro da barra ou fora dela, sem cortar texto (SPEC-032). */
export type LadoDoNome = "dentro" | "direita" | "esquerda";

export type BarraNoCanva = {
  epico: string;
  left: number;
  top: number;
  width: number;
  height: number;
  nome: { left: number; width: number; lado: LadoDoNome };
};

export type LinhaDoTempoNoCanva = {
  barras: BarraNoCanva[];
  /** Posição horizontal da marca de hoje; null quando hoje está fora do trimestre. */
  hoje: number | null;
  /** Épicos que passaram do máximo da página e ficaram de fora (avisados na revisão). */
  fora: string[];
};

const px = (n: number) => Math.round(n * 10) / 10;

/** Largura estimada do nome na fonte das barras (11 px), com folga. */
const PX_POR_CARACTERE = 6.2;
const FOLGA = 8;
const DISTANCIA = 4;
const LARGURA_MINIMA = 4;

/**
 * SPEC-035: fonte do nome do épico na caixa da barra. A caixa tem largura fixa no modelo (o Canva não a alarga
 * pela edição); nome que não cabe em uma linha recebe fonte menor, só ele. Medido no Canva: ~0,53 px por ponto
 * por caractere (55 caracteres cabem em 206 px com fonte 7, não com 8). Devolve null quando o nome já cabe.
 */
export const FONTE_NOME_EPICO = { padrao: 10.6, minima: 6, pxPorPonto: 0.53, margem: 0 };

export function fonteDoNomeDoEpico(nome: string, larguraDaCaixa: number): number | null {
  const { padrao, minima, pxPorPonto, margem } = FONTE_NOME_EPICO;
  const util = larguraDaCaixa - margem;
  if (nome.length * pxPorPonto * padrao <= util) return null;
  return Math.max(minima, Math.floor(util / (nome.length * pxPorPonto)));
}

export function larguraDoNome(nome: string): number {
  return px(nome.length * PX_POR_CARACTERE + FOLGA);
}

/** Nome dentro da barra se couber; senão logo à direita; sem espaço à direita, à esquerda. */
export function posicaoDoNome(nome: string, barra: { left: number; width: number }, area: AreaLinhaDoTempo) {
  const largura = larguraDoNome(nome);
  if (largura <= barra.width) return { left: barra.left, width: barra.width, lado: "dentro" as const };
  const direita = barra.left + barra.width + DISTANCIA;
  if (direita + largura <= area.left + area.width) return { left: px(direita), width: largura, lado: "direita" as const };
  return { left: px(Math.max(area.left, barra.left - DISTANCIA - largura)), width: largura, lado: "esquerda" as const };
}

export function linhaDoTempoNoCanva(roadmap: Roadmap, area: AreaLinhaDoTempo): LinhaDoTempoNoCanva {
  // RN32: análises gravadas antes da RN32 trazem outra ordem; a página sempre sai em cascata.
  const ordenadas = ordenarBarrasRN32(roadmap.barras);
  const naPagina = ordenadas.slice(0, MAX_EPICOS_POR_PAGINA);
  return {
    barras: naPagina.map((b, i) => {
      const barra = {
        left: px(area.left + b.posicao_inicio * area.width),
        width: px(Math.max(LARGURA_MINIMA, (b.posicao_fim - b.posicao_inicio) * area.width)),
      };
      return {
        epico: b.epico,
        ...barra,
        top: px(area.top + i * (area.alturaLinha + area.espaco)),
        height: area.alturaLinha,
        nome: posicaoDoNome(b.epico, barra, area),
      };
    }),
    hoje: roadmap.hoje === null ? null : px(area.left + roadmap.hoje * area.width),
    fora: ordenadas.slice(MAX_EPICOS_POR_PAGINA).map((b) => b.epico),
  };
}

/**
 * Operações de edição da linha do tempo numa página do modelo v2 (SPEC-032): posiciona, redimensiona e nomeia
 * as barras, apaga as que sobram e leva a marca de hoje à posição certa, com a linha até a última barra.
 * As barras continuam grupos comuns do Canva (retângulo + texto), que o analista ajusta à mão.
 */
export function ajusteDaLinhaDoTempo(elementos: ElementoPagina[], roadmap: Roadmap, area: AreaLinhaDoTempo): OperacaoEdicao[] {
  const grupos = elementos.filter((e) => e.type === "group");
  const barras = grupos
    .filter((g) => g.children?.length === 2 && g.children.some((c) => c.type === "text") && g.top >= area.top - 1)
    .sort((a, b) => a.top - b.top);
  const pino = grupos.find((g) => g.children?.some((c) => c.type === "line"));
  if (barras.length !== MAX_EPICOS_POR_PAGINA || !pino) {
    throw new Error(`Página fora do modelo FUP v2: ${barras.length} barras (esperado ${MAX_EPICOS_POR_PAGINA}), pino ${pino ? "ok" : "não achado"}.`);
  }
  const linha = linhaDoTempoNoCanva(roadmap, area);
  const ops: OperacaoEdicao[] = [];

  barras.forEach((g, i) => {
    const b = linha.barras[i];
    if (!b) {
      ops.push({ type: "delete_element", locator_id: g.locator_id });
      return;
    }
    const ret = g.children!.find((c) => c.type !== "text")!;
    const txt = g.children!.find((c) => c.type === "text")!;
    ops.push({ type: "resize_element", locator_id: ret.locator_id, width: b.width, height: b.height });
    ops.push({ type: "position_element", locator_id: ret.locator_id, top: b.top, left: b.left });
    // O Canva não redimensiona caixa de texto pela edição: a caixa mantém a largura e o nome é posicionado
    // pelo alinhamento (centro dentro da barra; início à direita dela; fim à esquerda dela).
    const { lado } = b.nome;
    const left =
      lado === "dentro" ? b.left + b.width / 2 - txt.width / 2 : lado === "direita" ? b.nome.left : b.nome.left + b.nome.width - txt.width;
    const alinhamento = lado === "dentro" ? "center" : lado === "direita" ? "start" : "end";
    ops.push({ type: "replace_text", locator_id: txt.locator_id, text: b.epico });
    const fonte = fonteDoNomeDoEpico(b.epico, txt.width);
    ops.push({
      type: "format_text",
      locator_id: txt.locator_id,
      formatting: fonte === null ? { text_align: alinhamento } : { text_align: alinhamento, font_size: fonte },
    });
    ops.push({ type: "position_element", locator_id: txt.locator_id, top: px(b.top + 3), left: px(left) });
  });

  if (linha.hoje === null || linha.barras.length === 0) {
    ops.push({ type: "delete_element", locator_id: pino.locator_id });
  } else {
    const traco = pino.children!.find((c) => c.type === "line")!;
    const circulo = pino.children!.find((c) => c.type === "shape") ?? pino.children![0];
    const centro = circulo.left + circulo.width / 2;
    const ultima = linha.barras[linha.barras.length - 1];
    for (const c of pino.children!) {
      if (c.type !== "line") ops.push({ type: "position_element", locator_id: c.locator_id, top: c.top, left: px(c.left + linha.hoje - centro) });
    }
    ops.push({
      type: "update_line_properties",
      locator_id: traco.locator_id,
      start: { top: px(circulo.top + circulo.height / 2), left: linha.hoje },
      end: { top: px(ultima.top + ultima.height), left: linha.hoje },
    });
  }
  return ops;
}
