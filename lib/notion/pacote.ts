// Formato do pacote do período (SPEC-018, D3, D4): o que foi lido do Notion, sem LLM, pronto para guardar
// (SPEC-019) e para os agentes (FTE-007). Mudou o formato? Suba VERSAO_PACOTE.
export const VERSAO_PACOTE = 3;

/** Datas no formato "AAAA-MM-DD"; o período vai de `inicio` a `fim`, inclusive (RN03). */
export type Periodo = { inicio: string; fim: string };

export type CardDoPeriodo = {
  titulo: string;
  semana: string | null;
  mes: string | null;
  /** Data de edição registrada pelo Notion (RN21). */
  editado_em: string;
  evolucao: string | null;
  visao_de_futuro: string | null;
};

export type EntregaDoPacote = {
  nome: string;
  epico: string | null;
  status: string | null;
  prioridade: string | null;
  prazo: string | null;
  replanejado_para: string | null;
  data_de_entrega: string | null;
  cards: CardDoPeriodo[];
};

/** Épico do Roadmap. O status do épico não entra (RN20). */
export type EpicoDoPacote = {
  nome: string;
  prazo_inicio: string | null;
  prazo_fim: string | null;
  prioridade: string | null;
  replanejamento: string | null;
  data_de_entrega: string | null;
  /** Só para montar o backlog (RN27, SPEC-020): o status do épico em si não vai para o report (RN20). */
  no_backlog: boolean;
};

export type Pacote = {
  /** 1 = sem `no_backlog` nos épicos (lido antes da SPEC-020). 2 = sem `ja_comunicadas` (antes da SPEC-044). */
  versao: 1 | 2 | 3;
  periodo: Periodo;
  /** Cabeçalho do report (D5); null = seção não encontrada ou vazia. */
  cabecalho: { key_results: string[] | null; foco: string | null; prioridades: string[] | null };
  stakeholders: { papel: string; nome: string | null }[];
  epicos: EpicoDoPacote[];
  entregas: EntregaDoPacote[];
  /** RN46: entregas fora desta FUP por já terem sido comunicadas como Entregue; `cards` = cards no período. */
  ja_comunicadas?: { nome: string; cards: number }[];
  /** Cards do período sem entrega ligada. */
  cards_sem_entrega: CardDoPeriodo[];
  /** RN01: tudo o que veio vazio, com o nome do campo, para o analista corrigir o Notion. */
  vazios: string[];
};
