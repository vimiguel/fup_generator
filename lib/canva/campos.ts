// Monta os campos de autofill do modelo FUP a partir do conteúdo da Análise (SPEC-005, D2).
// Nomes dos campos = nomes marcados no modelo do Canva (app "Data autofill").
import { IMAGENS_SELOS } from "./selos-imagens.ts";

/** Seções de Analise.conteudo (docs/entidades.md) usadas pelo report. */
export type ConteudoAnalise = {
  cabecalho: {
    projeto: string;
    atualizado_em: string; // dd/mm/aaaa
    analista: string;
    krs: string[];
    foco: string;
    prioridades: string[];
    stakeholders: { papel: string; nome: string }[];
    meses: string[]; // 3 meses do quarter, na ordem
  };
  entregas: {
    entrega: string;
    prioridade: string;
    status: string;
    prazo: string;
    replanejamento: string;
    data_entrega: string;
  }[];
  destaques: { titulo: string; descricao: string }[];
  outras_entregas: string[];
  proximos_passos: { titulo: string; descricao: string }[];
  backlog: string[];
  links: { titulo: string; url: string }[];
};

export type TipoCampo = "text" | "image" | "chart" | "sheet";
export type Dataset = Record<string, { type: TipoCampo }>;
export type ValorCampo = { type: "text"; text: string } | { type: "image"; asset_id: string };

/** Linhas da grade de entregas no modelo FUP v2 (SPEC-030, RN33: até 10 entregas). */
export const LINHAS_ENTREGAS = 10;
const COLUNAS = ["ENTREGA", "PRIORIDADE", "STATUS", "PRAZO", "REPLANEJAMENTO", "DATA_ENTREGA"] as const;

/** Colunas coloridas: vão como selo (imagem) escolhido pelo valor (SPEC-005). */
const COLUNAS_SELO: readonly string[] = ["PRIORIDADE", "STATUS"];

/** Nomes dos campos de imagem da grade (E1_SELO_PRIORIDADE, E1_SELO_STATUS, ...). */
export function camposDeSelo(): string[] {
  const nomes: string[] = [];
  for (let n = 1; n <= LINHAS_ENTREGAS; n++) for (const coluna of COLUNAS_SELO) nomes.push(`E${n}_SELO_${coluna}`);
  return nomes;
}

const VAZIO = "-";

function texto(valor: string | undefined): ValorCampo {
  const limpo = (valor ?? "").trim();
  // Campo omitido manteria o texto do modelo; vazio vai como "-" (SPEC-005, seção 5).
  return { type: "text", text: limpo === "" ? VAZIO : limpo };
}

function linhas(itens: string[]): string {
  return itens.map((i) => i.trim()).filter(Boolean).join("\n");
}

/** SPEC-033: nome do link no report; sem nome, "Link". */
export function nomeDoLink(titulo: string): string {
  return titulo.trim() || "Link";
}

/** Caracteres que cabem numa linha da coluna Entrega do quadro (SPEC-031, conferido no modelo v2). */
export const LIMITE_NOME_ENTREGA = 32;

/** SPEC-033: com a fonte reduzida, caracteres que cabem em 1 linha e em 2 linhas da coluna Entrega. */
export const NOME_REDUZIDO = { porLinha: 46, maximo: 90 };

/** Nomes de entrega que não cabem nem com a fonte reduzida (SPEC-033): o analista encurta no Notion. */
export function nomesLongos(nomes: string[]): string[] {
  return [...new Set(nomes.map((n) => n.trim()).filter((n) => n.length > NOME_REDUZIDO.maximo))];
}

/** Textos de cada campo. Os selos são resolvidos depois (precisam do asset_id). */
export function montarTextos(c: ConteudoAnalise): Record<string, ValorCampo> {
  if (c.entregas.length > LINHAS_ENTREGAS) {
    // RN33: acima de 10 entregas, a página não é gerada.
    throw new Error(`O quadro do report comporta até ${LINHAS_ENTREGAS} entregas; esta análise tem ${c.entregas.length}.`);
  }
  const h = c.cabecalho;
  const campos: Record<string, ValorCampo> = {
    PROJETO_NOME: texto(h.projeto),
    ATUALIZACAO: texto(
      h.atualizado_em || h.analista ? `Atualizado em ${h.atualizado_em || VAZIO} por ${h.analista || VAZIO}` : "",
    ),
    KRS: texto(linhas(h.krs)),
    FOCO: texto(h.foco),
    PRIORIDADES: texto(linhas(h.prioridades)),
    STAKEHOLDERS: texto(linhas(h.stakeholders.map((s) => `${s.papel}: ${s.nome}`))),
    MES_1: texto(h.meses[0]),
    MES_2: texto(h.meses[1]),
    MES_3: texto(h.meses[2]),
    DESTAQUES: texto(linhas(c.destaques.map((d) => `${d.titulo}: ${d.descricao}`))),
    OUTRAS_ENTREGAS: texto(linhas(c.outras_entregas)),
    PROXIMOS_PASSOS: texto(linhas(c.proximos_passos.map((p) => `${p.titulo}: ${p.descricao}`))),
    BACKLOG: texto(linhas(c.backlog)),
    // SPEC-033: só os nomes; o endereço vai embutido em cada nome na edição (lib/canva/pagina.ts).
    LINKS: texto(linhas(c.links.map((l) => nomeDoLink(l.titulo)))),
  };
  for (let n = 1; n <= LINHAS_ENTREGAS; n++) {
    const e = c.entregas[n - 1];
    const valores: Record<(typeof COLUNAS)[number], string | undefined> = {
      ENTREGA: e?.entrega,
      PRIORIDADE: e?.prioridade,
      STATUS: e?.status,
      PRAZO: e?.prazo,
      REPLANEJAMENTO: e?.replanejamento,
      DATA_ENTREGA: e?.data_entrega,
    };
    for (const coluna of COLUNAS) {
      const nome = `E${n}_${coluna}`;
      if (!COLUNAS_SELO.includes(coluna)) campos[nome] = texto(valores[coluna]);
    }
  }
  return campos;
}

/** Nomes que o modelo precisa ter, com o tipo esperado. */
export function camposEsperados(): Dataset {
  const esperado: Dataset = {};
  for (const nome of Object.keys(montarTextos(conteudoVazio()))) esperado[nome] = { type: "text" };
  for (const nome of camposDeSelo()) esperado[nome] = { type: "image" };
  return esperado;
}

/** Confere os campos enviados contra o dataset do modelo. Divergência: erro com a lista de nomes. */
export function validarCampos(enviados: Record<string, { type: string }>, dataset: Dataset): void {
  const faltandoNoModelo = Object.keys(enviados).filter((n) => !(n in dataset));
  const faltandoNoEnvio = Object.keys(dataset).filter((n) => !(n in enviados));
  const tipoErrado = Object.keys(enviados).filter((n) => n in dataset && dataset[n].type !== enviados[n].type);
  const problemas: string[] = [];
  if (faltandoNoModelo.length) problemas.push(`campos inexistentes no modelo: ${faltandoNoModelo.join(", ")}`);
  if (faltandoNoEnvio.length) problemas.push(`campos do modelo faltando no envio: ${faltandoNoEnvio.join(", ")}`);
  if (tipoErrado.length) {
    problemas.push(
      `tipo diferente do modelo: ${tipoErrado.map((n) => `${n} (modelo: ${dataset[n].type}, envio: ${enviados[n].type})`).join(", ")}`,
    );
  }
  if (problemas.length) throw new Error(`Campos não batem com o modelo do Canva — ${problemas.join("; ")}.`);
}

export function conteudoVazio(): ConteudoAnalise {
  return {
    cabecalho: { projeto: "", atualizado_em: "", analista: "", krs: [], foco: "", prioridades: [], stakeholders: [], meses: [] },
    entregas: [],
    destaques: [],
    outras_entregas: [],
    proximos_passos: [],
    backlog: [],
    links: [],
  };
}

/** Selos com imagem cadastrada (lib/canva/selos/, SPEC-029): o código não lista valores fixos. */
const SELOS_DISPONIVEIS: ReadonlySet<string> = new Set(Object.keys(IMAGENS_SELOS));

/** Selo do valor: a imagem dele, se cadastrada; senão o selo vazio (SPEC-029). */
export function escolherSelo(valor: string | undefined, disponiveis: ReadonlySet<string> = SELOS_DISPONIVEIS): string {
  const arquivo = arquivoDoSelo(valor);
  return disponiveis.has(arquivo) ? arquivo : "vazio.png";
}

/** Arquivo do selo de cada campo de imagem da grade. Linha sem entrega, valor vazio ou sem cor: "vazio.png". */
export function selosNecessarios(c: ConteudoAnalise, disponiveis: ReadonlySet<string> = SELOS_DISPONIVEIS): Record<string, string> {
  const selos: Record<string, string> = {};
  for (let n = 1; n <= LINHAS_ENTREGAS; n++) {
    const e = c.entregas[n - 1];
    selos[`E${n}_SELO_PRIORIDADE`] = escolherSelo(e?.prioridade, disponiveis);
    selos[`E${n}_SELO_STATUS`] = escolherSelo(e?.status, disponiveis);
  }
  return selos;
}

/** SPEC-029: valores de Prioridade e Status (como vieram do Notion, RN02) que não têm cor no Canva. */
export function valoresSemSelo(
  entregas: { prioridade?: string; status?: string }[],
  disponiveis: ReadonlySet<string> = SELOS_DISPONIVEIS,
): string[] {
  const sem = new Set<string>();
  for (const e of entregas) {
    for (const valor of [e.prioridade, e.status]) {
      if (valor?.trim() && !disponiveis.has(arquivoDoSelo(valor))) sem.add(valor.trim());
    }
  }
  return [...sem];
}

/** Arquivo do selo de um valor: sem acento, minúsculas e hífens ("Em homologação" → em-homologacao.png).
 *  Maiúsculas e acentos não contam (decisão do PMO na implementação da SPEC-029). */
export function arquivoDoSelo(valor: string | undefined): string {
  const slug = (valor ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
  return `${slug || "vazio"}.png`;
}
