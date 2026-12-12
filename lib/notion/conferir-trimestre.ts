// Conferência do Notion ao salvar um Trimestre (SPEC-014, RN17, D4): acesso, tipo dos links e campos
// esperados nas tabelas de Evoluções e de Entregas. Só leitura; cerca de 6 chamadas.
import type { DadosTrimestre } from "../db";
import type { CampoTrimestre, ErrosTrimestre } from "../trimestres/validar";
import { criarLeitorNotion, ErroConexaoNotion, ErroConfiguracaoNotion, type LeitorNotion } from "./api";

export type ResultadoConferencia = { ok: true } | { ok: false; erros: ErrosTrimestre };
export type ConferirTrimestre = (dados: DadosTrimestre) => Promise<ResultadoConferencia>;

const INTEGRACAO = "Conexão projeto FUP";

// RN17: mensagens que dizem o que corrigir no Notion.
export const ERRO_SEM_ACESSO = `a integração não acessa esta página. No Notion, abra a página, clique em … > Conexões e escolha ${INTEGRACAO}`;
export const ERRO_PAGINA_NAO_TABELA = "este link é de uma página, não de uma tabela";
export const ERRO_TABELA_NAO_PAGINA = "este link é de uma tabela, não de uma página";
export const ERRO_ENTREGAS_SEM_ACESSO = `a integração não acessa a tabela de Entregas ligada a esta tabela. No Notion, abra a página onde ela está, clique em … > Conexões e escolha ${INTEGRACAO}`;
export const ERRO_CONEXAO = "Não foi possível falar com o Notion. Tente de novo em instantes.";
export const ERRO_CONFIGURACAO =
  "A conferência do Notion não está configurada (chave da integração ausente ou recusada). Avise quem administra a aplicação.";

/** Campos esperados (D4, D12). Nome exato: espaço sobrando conta como faltando. */
type CampoEsperado = { nome: string; tipo: "relation" | "select" | "date" };
const CAMPOS_EVOLUCOES: CampoEsperado[] = [
  { nome: "Entrega", tipo: "relation" },
  { nome: "Semana", tipo: "select" },
  { nome: "Mês", tipo: "select" },
];
const CAMPOS_ENTREGAS: CampoEsperado[] = [
  { nome: "Status", tipo: "relation" },
  { nome: "Prioridade", tipo: "relation" },
  { nome: "Prazo", tipo: "date" },
  { nome: "Replanejado para", tipo: "date" },
  { nome: "Data de entrega", tipo: "date" },
];
const NOME_TIPO: Record<CampoEsperado["tipo"], string> = { relation: "vínculo", select: "seleção", date: "data" };

type Propriedades = Record<string, { type?: string; relation?: { data_source_id?: string } }>;

/** Campos faltando ou com tipo errado, numa frase por campo. */
export function camposFaltando(propriedades: Propriedades, esperados: CampoEsperado[], tabela: string): string[] {
  return esperados.flatMap(({ nome, tipo }) => {
    const atual = propriedades[nome];
    if (!atual) return [`falta o campo ${nome} na tabela de ${tabela}`];
    if (atual.type !== tipo) return [`falta o campo ${nome} na tabela de ${tabela} (precisa ser do tipo ${NOME_TIPO[tipo]})`];
    return [];
  });
}

const comHifens = (id: string) => id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
const ehTipoTrocado = (r: { status: number; corpo: Record<string, unknown> }, texto: string) =>
  r.status === 400 && String(r.corpo.message ?? "").includes(texto);

async function conferirPagina(ler: LeitorNotion, id: string): Promise<string | null> {
  const r = await ler(`/pages/${comHifens(id)}`);
  if (r.status === 200) return null;
  if (r.status === 404) return ERRO_SEM_ACESSO;
  if (ehTipoTrocado(r, "is a database")) return ERRO_TABELA_NAO_PAGINA;
  return ERRO_SEM_ACESSO;
}

/** Devolve o ID da primeira fonte de dados da tabela, ou o erro do campo. */
async function conferirTabela(ler: LeitorNotion, id: string): Promise<{ fonte: string | null; erro: string | null }> {
  const r = await ler(`/databases/${comHifens(id)}`);
  if (r.status === 200) {
    const fontes = (r.corpo.data_sources as { id: string }[] | undefined) ?? [];
    return { fonte: fontes[0]?.id ?? null, erro: null };
  }
  if (ehTipoTrocado(r, "is a page")) return { fonte: null, erro: ERRO_PAGINA_NAO_TABELA };
  return { fonte: null, erro: ERRO_SEM_ACESSO };
}

async function conferirEvolucoes(ler: LeitorNotion, fonte: string): Promise<string | null> {
  const evolucoes = await ler(`/data_sources/${fonte}`);
  if (evolucoes.status !== 200) return ERRO_SEM_ACESSO;
  const props = (evolucoes.corpo.properties ?? {}) as Propriedades;
  const faltando = camposFaltando(props, CAMPOS_EVOLUCOES, "Evoluções");
  if (faltando.length > 0) return faltando.join("; ");

  // D4: a tabela de Entregas é encontrada pelo vínculo "Entrega", sem link próprio.
  const fonteEntregas = props.Entrega.relation?.data_source_id;
  if (!fonteEntregas) return "falta o campo Entrega na tabela de Evoluções (precisa ser do tipo vínculo)";
  const entregas = await ler(`/data_sources/${fonteEntregas}`);
  if (entregas.status !== 200) return ERRO_ENTREGAS_SEM_ACESSO;
  const faltandoEntregas = camposFaltando((entregas.corpo.properties ?? {}) as Propriedades, CAMPOS_ENTREGAS, "Entregas");
  return faltandoEntregas.length > 0 ? faltandoEntregas.join("; ") : null;
}

/** RN17 e RN07: confere tudo; qualquer erro impede salvar. */
export function criarConferenciaTrimestre(ler: LeitorNotion = criarLeitorNotion()): ConferirTrimestre {
  return async (dados) => {
    const erros: ErrosTrimestre = {};
    try {
      const pagina = await conferirPagina(ler, dados.notion_page_id);
      if (pagina) erros.link_pagina = pagina;

      const tabelas: { campo: CampoTrimestre; id: string }[] = [
        { campo: "link_stakeholders", id: dados.stakeholders_db_id },
        { campo: "link_roadmap", id: dados.roadmap_db_id },
        { campo: "link_evolucoes", id: dados.evolucoes_db_id },
      ];
      for (const { campo, id } of tabelas) {
        const { fonte, erro } = await conferirTabela(ler, id);
        if (erro) erros[campo] = erro;
        else if (campo === "link_evolucoes") {
          const erroEvolucoes = fonte ? await conferirEvolucoes(ler, fonte) : ERRO_SEM_ACESSO;
          if (erroEvolucoes) erros.link_evolucoes = erroEvolucoes;
        }
      }
    } catch (erro) {
      if (erro instanceof ErroConfiguracaoNotion) return { ok: false, erros: { geral: ERRO_CONFIGURACAO } };
      if (erro instanceof ErroConexaoNotion) return { ok: false, erros: { geral: ERRO_CONEXAO } };
      throw erro;
    }
    return Object.keys(erros).length > 0 ? { ok: false, erros } : { ok: true };
  };
}
