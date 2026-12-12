// Parte estruturada da análise, sem LLM (SPEC-020, D3, RN02): cabeçalho, roadmap, quadro de entregas,
// backlog e links, montados a partir do pacote lido do Notion (SPEC-018/019).
import type { Pacote } from "../notion/pacote";
import { dataBrasilia } from "../ciclo/periodo";
import { VERSAO_FORMATO_CONTEUDO, type BarraDoRoadmap, type ConteudoAnaliseV2 } from "./conteudo";

/** RN25: ordem do quadro de entregas. */
export const ORDEM_STATUS = ["Entregue", "Em homologação", "Em andamento", "Parado", "Backlog"];
export const ORDEM_PRIORIDADE = ["Crítica", "Alta", "Média", "Baixa"];

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

type Entrada = {
  pacote: Pacote;
  projeto: { nome: string; analista: string };
  trimestre: {
    ano: number;
    trimestre: string; // "Q1".."Q4"
    notion_page_id: string;
    stakeholders_db_id: string;
    roadmap_db_id: string;
    evolucoes_db_id: string | null;
  };
  geradoEm: Date;
};

const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const posicaoNaLista = (lista: string[], valor: string | null) => {
  const i = valor ? lista.findIndex((x) => normalizar(x) === normalizar(valor)) : -1;
  return i < 0 ? lista.length : i; // fora da lista: vai para o fim
};
const br = (iso: string | null) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "");
const dia = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const linkNotion = (id: string) => `https://www.notion.so/${id.replace(/-/g, "")}`;

/** Primeiro e último dia do trimestre ("AAAA-MM-DD"). */
export function limitesDoTrimestre(ano: number, trimestre: string) {
  const q = Number(trimestre.replace(/\D/g, ""));
  const mesInicio = (q - 1) * 3; // 0-based
  const inicio = new Date(Date.UTC(ano, mesInicio, 1)).toISOString().slice(0, 10);
  const fim = new Date(Date.UTC(ano, mesInicio + 3, 0)).toISOString().slice(0, 10);
  return { inicio, fim, meses: [0, 1, 2].map((n) => MESES[mesInicio + n]) };
}

/** RN26: barras pelo Prazo de-até, cortadas no trimestre, mais curtas primeiro, com a posição de hoje. */
export function montarRoadmap(epicos: Pacote["epicos"], ano: number, trimestre: string, hojeIso: string) {
  const { inicio, fim } = limitesDoTrimestre(ano, trimestre);
  const t0 = dia(inicio);
  const total = dia(fim) - t0;
  const posicao = (iso: string) => Math.round(((dia(iso) - t0) / total) * 1000) / 1000;
  const barras: (BarraDoRoadmap & { duracao: number })[] = [];
  const sem_prazo: string[] = [];
  for (const e of epicos) {
    if (!e.prazo_inicio || !e.prazo_fim) {
      sem_prazo.push(e.nome);
      continue;
    }
    if (e.prazo_fim < inicio || e.prazo_inicio > fim) continue; // fora do trimestre
    const i = e.prazo_inicio < inicio ? inicio : e.prazo_inicio;
    const f = e.prazo_fim > fim ? fim : e.prazo_fim;
    barras.push({ epico: e.nome, inicio: i, fim: f, posicao_inicio: posicao(i), posicao_fim: posicao(f), duracao: dia(f) - dia(i) });
  }
  barras.sort((a, b) => a.duracao - b.duracao || a.epico.localeCompare(b.epico, "pt-BR"));
  return {
    inicio,
    fim,
    hoje: hojeIso < inicio || hojeIso > fim ? null : posicao(hojeIso),
    barras: barras.map((b) => ({
      epico: b.epico,
      inicio: b.inicio,
      fim: b.fim,
      posicao_inicio: b.posicao_inicio,
      posicao_fim: b.posicao_fim,
    })),
    sem_prazo,
  };
}

/** RN25: por status (Entregue, Em homologação, Em andamento, Parado, Backlog), depois por prioridade. */
export function ordenarEntregas<T extends { status: string | null; prioridade: string | null; nome: string }>(lista: T[]): T[] {
  return [...lista].sort(
    (a, b) =>
      posicaoNaLista(ORDEM_STATUS, a.status) - posicaoNaLista(ORDEM_STATUS, b.status) ||
      posicaoNaLista(ORDEM_PRIORIDADE, a.prioridade) - posicaoNaLista(ORDEM_PRIORIDADE, b.prioridade) ||
      a.nome.localeCompare(b.nome, "pt-BR"),
  );
}

export function montarDadosEstruturados({ pacote, projeto, trimestre, geradoEm }: Entrada): {
  versao_formato: typeof VERSAO_FORMATO_CONTEUDO;
  conteudo: ConteudoAnaliseV2;
} {
  const hoje = dataBrasilia(geradoEm);
  const { meses } = limitesDoTrimestre(trimestre.ano, trimestre.trimestre);
  const c = pacote.cabecalho;

  const conteudo: ConteudoAnaliseV2 = {
    // RN02: copiados do pacote, sem passar pelo LLM.
    cabecalho: {
      projeto: projeto.nome,
      atualizado_em: br(hoje),
      analista: projeto.analista,
      krs: c.key_results ?? [],
      foco: c.foco ?? "",
      prioridades: c.prioridades ?? [],
      stakeholders: pacote.stakeholders.map((s) => ({ papel: s.papel, nome: s.nome ?? "" })),
      meses,
    },
    roadmap: montarRoadmap(pacote.epicos, trimestre.ano, trimestre.trimestre, hoje),
    // RN20, RN24: dados e status atual da entrega.
    entregas: ordenarEntregas(pacote.entregas).map((e) => ({
      entrega: e.nome,
      prioridade: e.prioridade ?? "",
      status: e.status ?? "",
      prazo: br(e.prazo),
      replanejamento: br(e.replanejado_para),
      data_entrega: br(e.data_de_entrega),
    })),
    // RN27: só os épicos com status Backlog (pacote v1 não sabe: backlog vazio).
    backlog: pacote.epicos.filter((e) => e.no_backlog === true).map((e) => ({ epico: e.nome, descricao: "" })),
    links: [
      { titulo: "Página do projeto no Notion", url: linkNotion(trimestre.notion_page_id) },
      { titulo: "Stakeholders", url: linkNotion(trimestre.stakeholders_db_id) },
      { titulo: "Roadmap", url: linkNotion(trimestre.roadmap_db_id) },
      ...(trimestre.evolucoes_db_id ? [{ titulo: "Evoluções", url: linkNotion(trimestre.evolucoes_db_id) }] : []),
    ],
    // Preenchidos pelos agentes (SPEC-021).
    destaques: [],
    outras_entregas: [],
    proximos_passos: [],
    alertas: [],
    vazios: [...pacote.vazios, ...(pacote.entregas.length === 0 ? ["Quadro de entregas: nenhuma entrega no trimestre"] : [])],
  };
  return { versao_formato: VERSAO_FORMATO_CONTEUDO, conteudo };
}
