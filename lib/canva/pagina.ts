// Página do projeto no modelo FUP v2 (SPEC-031/032, D15 etapas 1 e 2): preenche o modelo com a Análise aprovada
// e, pela edição do Canva, monta a linha do tempo (RN32), apaga as linhas do quadro que sobram e sobe os blocos (RN33).
import type { ConteudoAnaliseV2 } from "../analise/conteudo.ts";
import { LINHAS_ENTREGAS, type ConteudoAnalise } from "./campos.ts";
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

export type PaginaDoProjeto = { id: string; url: string };

/** Gera a página do projeto no Canva: preenche, ajusta o quadro e salva. Devolve o id e o link. */
export async function montarPaginaDoProjeto(analise: ConteudoAnaliseV2, opcoes: OpcoesCanva): Promise<PaginaDoProjeto> {
  const conteudo = paraModelo(analise);
  const design = await gerarDesign(conteudo, opcoes);
  const sessao = new SessaoEdicao(opcoes.token);
  await sessao.iniciar();
  const { transacao, conteudo: doc } = await sessao.abrir(design.id, "SPEC-031/032: ajustar a página do projeto");
  try {
    const pagina = (doc as { pages: { elements: ElementoPagina[] }[] }).pages[0];
    // Uma edição por página (SPEC-031/032): linha do tempo (grupos: barras e pino) e quadro (elementos soltos).
    const operacoes = [
      ...ajusteDaLinhaDoTempo(pagina.elements, analise.roadmap, AREA_BARRAS),
      ...ajusteDoQuadro(pagina.elements.filter((e) => e.type !== "group"), conteudo.entregas.length).operacoes,
    ];
    await sessao.aplicar(transacao, 1, operacoes, "SPEC-031/032: linha do tempo e quadro de entregas");
    await sessao.finalizar(transacao, 1, "commit", "SPEC-031: salvar a página do projeto");
  } catch (erro) {
    await sessao.finalizar(transacao, 1, "cancel", "SPEC-031: descartar ajuste com erro").catch(() => {});
    throw erro;
  }
  return { id: design.id, url: `https://www.canva.com/design/${design.id}/edit` };
}
