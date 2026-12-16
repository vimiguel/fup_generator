// Página do projeto no modelo FUP v2 (SPEC-031/032, D15 etapas 1 e 2): preenche o modelo com a Análise aprovada
// e, pela edição do Canva, monta a linha do tempo (RN32), apaga as linhas do quadro que sobram e sobe os blocos (RN33).
import type { ConteudoAnaliseV2 } from "../analise/conteudo.ts";
import { LIMITE_NOME_ENTREGA, LINHAS_ENTREGAS, NOME_REDUZIDO, nomeDoLink, type ConteudoAnalise } from "./campos.ts";
import { SessaoEdicao, type ElementoPagina, type OperacaoEdicao } from "./edicao.ts";
import { gerarDesign, type OpcoesCanva } from "./index.ts";
import { ajusteDaLinhaDoTempo } from "./linha-do-tempo.ts";
import { AREA_BARRAS, BLOCOS, QUADRO, topoDaLinha } from "./modelo-v2.ts";

/** Converte a Análise v2 nos campos do modelo. Recusa o formato antigo e mais de 10 entregas (RN33). */
export function paraModelo(c: ConteudoAnaliseV2): ConteudoAnalise {
  if (!c || !("roadmap" in c) || !Array.isArray(c.entregas)) {
    throw new Error("Análise no formato antigo: gere a análise de novo para montar o report.");
  }
  // RN33: acima de 10 entregas, a página não é gerada.
  if (c.entregas.length > LINHAS_ENTREGAS) {
    throw new Error(`O quadro do report comporta até ${LINHAS_ENTREGAS} entregas; esta análise tem ${c.entregas.length}.`);
  }
  return {
    cabecalho: c.cabecalho,
    entregas: c.entregas, // RN25: já vêm na ordem do quadro.
    destaques: c.destaques.map(({ titulo, descricao }) => ({ titulo, descricao })),
    outras_entregas: c.outras_entregas,
    proximos_passos: c.proximos_passos.map(({ titulo, descricao }) => ({ titulo, descricao })),
    backlog: c.backlog.map((b) => (b.descricao ? `${b.epico}: ${b.descricao}` : b.epico)),
    links: c.links,
  };
}

export type AjusteDoQuadro = { linhasApagadas: number[]; subida: number; operacoes: OperacaoEdicao[] };

/**
 * RN33: com n entregas, apaga as linhas n+1 a 10 (textos, selos e o separador de baixo de cada uma)
 * e sobe os blocos abaixo do quadro na altura das linhas apagadas. Elementos achados pela posição no modelo v2.
 */
export function ajusteDoQuadro(elementos: ElementoPagina[], entregas: number): AjusteDoQuadro {
  const linhasApagadas: number[] = [];
  for (let n = entregas + 1; n <= LINHAS_ENTREGAS; n++) linhasApagadas.push(n);
  const subida = linhasApagadas.length * QUADRO.alturaLinha;
  const operacoes: OperacaoEdicao[] = [];
  if (subida === 0) return { linhasApagadas, subida, operacoes };

  const naLinha = (e: ElementoPagina, n: number) => e.top >= topoDaLinha(n) - 0.5 && e.top <= topoDaLinha(n) + 20.5;
  for (const e of elementos) {
    if (linhasApagadas.some((n) => naLinha(e, n))) operacoes.push({ type: "delete_element", locator_id: e.locator_id });
    else if (e.top >= BLOCOS.destaques.topo - 0.5) {
      operacoes.push({ type: "position_element", locator_id: e.locator_id, top: Math.round((e.top - subida) * 10) / 10, left: e.left });
    }
  }
  return { linhasApagadas, subida, operacoes };
}

/** Fonte da célula Entrega quando o nome é longo (SPEC-033; no editor do Canva, de 9 para 7). */
export const FONTE_NOME_REDUZIDA = 8;

/**
 * SPEC-033: nome de entrega acima de 32 caracteres tem a fonte da sua célula reduzida e é posicionado
 * dentro da própria linha do quadro (1 ou 2 linhas), sem invadir a linha de baixo e sem cortar texto.
 */
export function ajusteDosNomesLongos(elementos: ElementoPagina[], nomes: string[]): OperacaoEdicao[] {
  const textos = elementos.flatMap((e) => [e, ...(e.children ?? [])]).filter((e) => e.type === "text" && e.left < 100);
  return nomes.flatMap((nome, i): OperacaoEdicao[] => {
    if (nome.trim().length <= LIMITE_NOME_ENTREGA) return [];
    const linha = topoDaLinha(i + 1);
    const celula = textos.find((e) => Math.abs(e.top - (linha + 6)) < 2);
    if (!celula) throw new Error(`Página fora do modelo FUP v2: célula da entrega ${i + 1} não achada.`);
    const duasLinhas = nome.trim().length > NOME_REDUZIDO.porLinha;
    return [
      { type: "format_text", locator_id: celula.locator_id, formatting: { font_size: FONTE_NOME_REDUZIDA } },
      { type: "position_element", locator_id: celula.locator_id, top: linha + (duasLinhas ? 0.5 : 5), left: celula.left },
    ];
  });
}

/** Caixa dos links no modelo v2 (bloco de baixo, à direita), em pixels do Canva. */
export const CAIXA_LINKS = { top: 994.5, left: 538.9, width: 172, alturaLinha: 11.2, fonte: 8 };

export type AjusteDosLinks = {
  /** Primeira edição: o primeiro nome na caixa do modelo, com o seu endereço, e uma caixa nova para cada outro. */
  operacoes: OperacaoEdicao[];
  /** Segunda edição: fonte e endereço das caixas novas, achadas pelo nome e pela posição. */
  formatar: (elementos: ElementoPagina[]) => OperacaoEdicao[];
};

/**
 * SPEC-033: cada link aparece pelo nome, um por linha, com o endereço embutido. O Canva aplica link à caixa
 * de texto inteira, então cada link tem a sua caixa. `subida` é quanto o bloco subiu (RN33).
 */
export function ajusteDosLinks(
  elementos: ElementoPagina[],
  links: { titulo: string; url: string }[],
  paginaId: string,
  subida: number,
): AjusteDosLinks {
  const caixa = elementos.flatMap((e) => [e, ...(e.children ?? [])]).find(
    (e) => e.type === "text" && Math.abs(e.top - CAIXA_LINKS.top) < 2 && Math.abs(e.left - CAIXA_LINKS.left) < 2,
  );
  if (!caixa) throw new Error("Página fora do modelo FUP v2: caixa dos links não achada.");
  if (links.length === 0) return { operacoes: [], formatar: () => [] };
  const topo = (k: number) => Math.round((CAIXA_LINKS.top - subida + k * CAIXA_LINKS.alturaLinha) * 10) / 10;
  const [primeiro, ...outros] = links;
  const operacoes: OperacaoEdicao[] = [
    { type: "replace_text", locator_id: caixa.locator_id, text: nomeDoLink(primeiro.titulo) },
    ...(primeiro.url ? [{ type: "format_text" as const, locator_id: caixa.locator_id, formatting: { link: primeiro.url } }] : []),
    ...outros.map((l, k): OperacaoEdicao => ({
      type: "add_text",
      page_id: paginaId,
      text: nomeDoLink(l.titulo),
      top: topo(k + 1),
      left: CAIXA_LINKS.left,
      width: CAIXA_LINKS.width,
    })),
  ];
  const formatar = (depois: ElementoPagina[]) =>
    outros.flatMap((l, k): OperacaoEdicao[] => {
      const nome = nomeDoLink(l.titulo);
      const nova = depois.find(
        (e) =>
          e.type === "text" &&
          Math.abs(e.top - topo(k + 1)) < 3 &&
          Math.abs(e.left - CAIXA_LINKS.left) < 2 &&
          (e.textRegions ?? []).map((r) => r.characters).join("").trim() === nome,
      );
      if (!nova) throw new Error(`Canva (edição): caixa do link "${nome}" não achada depois de criada.`);
      return [
        { type: "format_text", locator_id: nova.locator_id, formatting: { font_size: CAIXA_LINKS.fonte, ...(l.url ? { link: l.url } : {}) } },
      ];
    });
  return { operacoes, formatar };
}

export type PaginaDoProjeto = { id: string; url: string };

/** Gera a página do projeto no Canva: preenche, ajusta o quadro e salva. Devolve o id e o link. */
export async function montarPaginaDoProjeto(analise: ConteudoAnaliseV2, opcoes: OpcoesCanva): Promise<PaginaDoProjeto> {
  const conteudo = paraModelo(analise);
  const design = await gerarDesign(conteudo, opcoes);
  const sessao = new SessaoEdicao(opcoes.token);
  await sessao.iniciar();
  const { transacao, conteudo: doc } = await sessao.abrir(design.id, "SPEC-031/032: ajustar a página do projeto");
  try {
    const pagina = (doc as { pages: { id: string; elements: ElementoPagina[] }[] }).pages[0];
    // Uma transação por página (SPEC-031/032/033): linha do tempo (grupos), quadro (elementos soltos) e links.
    const quadro = ajusteDoQuadro(pagina.elements.filter((e) => e.type !== "group"), conteudo.entregas.length);
    const links = ajusteDosLinks(pagina.elements, analise.links, pagina.id, quadro.subida);
    const nomes = ajusteDosNomesLongos(pagina.elements, conteudo.entregas.map((e) => e.entrega));
    const operacoes = [
      ...ajusteDaLinhaDoTempo(pagina.elements, analise.roadmap, AREA_BARRAS),
      ...quadro.operacoes,
      ...nomes,
      ...links.operacoes,
    ];
    const depois = await sessao.aplicar(transacao, 1, operacoes, "SPEC-031/032/033: linha do tempo, quadro e links");
    const formatar = links.formatar(depois);
    if (formatar.length) await sessao.aplicar(transacao, 1, formatar, "SPEC-033: fonte e endereço de cada link");
    await sessao.finalizar(transacao, 1, "commit", "SPEC-031: salvar a página do projeto");
  } catch (erro) {
    await sessao.finalizar(transacao, 1, "cancel", "SPEC-031: descartar ajuste com erro").catch(() => {});
    throw erro;
  }
  return { id: design.id, url: `https://www.canva.com/design/${design.id}/edit` };
}
