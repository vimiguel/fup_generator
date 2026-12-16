// Agente de sinais (SPEC-021, D13): uma chamada por entrega, em paralelo. Fatos do período, alertas
// (RN22, RN23) e classificação (RN28). Prompt: prompts/agente-sinais.md.
import type { CardDoPeriodo, EntregaDoPacote, Periodo } from "../notion/pacote";
import { chamarAgente, ErroFormato, type ClienteModelo, type UsoDoAgente } from "./cliente";

export const TIPOS_ALERTA = [
  "atraso_sem_replanejamento",
  "replanejamento_vencido",
  "replanejamento_passa_do_mes",
  "entregue_sem_data",
  "data_sem_entregue",
  "sem_atualizacao",
  "status_sem_explicacao",
] as const;
export const CLASSIFICACOES = ["destaque", "outra_entrega", "nenhuma"] as const;

export type Sinais = {
  entrega: string;
  feito: string;
  falta: string;
  motivo_status: string;
  alertas: { tipo: (typeof TIPOS_ALERTA)[number]; texto: string }[];
  classificacao: (typeof CLASSIFICACOES)[number];
  justificativa: string;
};

const texto = { type: "string" };
export const SCHEMA_SINAIS = {
  type: "object",
  properties: {
    entrega: texto,
    feito: texto,
    falta: texto,
    motivo_status: texto,
    alertas: {
      type: "array",
      items: {
        type: "object",
        properties: { tipo: { type: "string", enum: [...TIPOS_ALERTA] }, texto },
        required: ["tipo", "texto"],
        additionalProperties: false,
      },
    },
    classificacao: { type: "string", enum: [...CLASSIFICACOES] },
    justificativa: texto,
  },
  required: ["entrega", "feito", "falta", "motivo_status", "alertas", "classificacao", "justificativa"],
  additionalProperties: false,
};

/** D3: só a entrega e os seus cards do período, em JSON enxuto. */
/** RN40: `dataReferencia` é a data de referência do ciclo, usada para julgar prazo e atraso. */
export function entradaDosSinais(entrega: EntregaDoPacote, periodo: Periodo, dataReferencia: string) {
  const card = (c: CardDoPeriodo) => ({
    titulo: c.titulo,
    semana: c.semana,
    mes: c.mes,
    evolucao: c.evolucao,
    visao_de_futuro: c.visao_de_futuro,
  });
  return {
    data_referencia: dataReferencia,
    periodo,
    entrega: {
      nome: entrega.nome,
      epico: entrega.epico,
      status: entrega.status,
      prioridade: entrega.prioridade,
      prazo: entrega.prazo,
      replanejado_para: entrega.replanejado_para,
      data_de_entrega: entrega.data_de_entrega,
    },
    cards: entrega.cards.map(card),
  };
}

const ehTexto = (v: unknown): v is string => typeof v === "string";

export function validarSinais(json: unknown, nomeEntrega: string): Sinais {
  const s = json as Partial<Sinais> | null;
  if (
    !s ||
    ![s.feito, s.falta, s.motivo_status, s.justificativa].every(ehTexto) ||
    !Array.isArray(s.alertas) ||
    !s.alertas.every((a) => a && TIPOS_ALERTA.includes(a.tipo) && ehTexto(a.texto)) ||
    !CLASSIFICACOES.includes(s.classificacao as Sinais["classificacao"])
  ) {
    throw new ErroFormato("sinais fora do formato");
  }
  // Uma entrega por chamada: o nome é sempre o do pacote (RN01).
  return { ...(s as Sinais), entrega: nomeEntrega };
}

export async function lerSinais(
  entregas: EntregaDoPacote[],
  periodo: Periodo,
  dataReferencia: string,
  cliente?: ClienteModelo,
): Promise<{ sinais: Sinais[]; uso: UsoDoAgente[] }> {
  // Em paralelo; se uma falhar, a geração inteira falha (nada parcial).
  const r = await Promise.all(
    entregas.map((e) =>
      chamarAgente({
        agente: "sinais",
        entrada: entradaDosSinais(e, periodo, dataReferencia),
        schema: SCHEMA_SINAIS,
        validar: (json) => validarSinais(json, e.nome),
        maxTokens: 8_000,
        cliente,
      }),
    ),
  );
  return { sinais: r.map((x) => x.resultado), uso: r.map((x) => x.uso) };
}
