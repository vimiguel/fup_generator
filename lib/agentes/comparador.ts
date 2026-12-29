// Agente comparador (SPEC-038, D13): resumo, avanços, pontos de atenção e novidades desde a FUP anterior,
// a partir das diferenças calculadas sem LLM (SPEC-037, D3). Só no app, nunca no Canva (RN39).
// Prompt: prompts/agente-comparador.md + base de contexto.
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Diferencas } from "../comparacao/diferencas";
import type { Pacote } from "../notion/pacote";
import { chamarAgente, ErroFormato, type ClienteModelo, type UsoDoAgente } from "./cliente";

export const TIPOS_ATENCAO = [
  "sem_atualizacao",
  "entrega_reaberta",
  "replanejou_de_novo",
  "parou",
  "atrasou",
  "replanejamento_passa_do_mes",
  "proximo_passo_sem_avanco",
  "sem_card",
] as const;

export type TextoComparacao = {
  resumo: string;
  avancos: { entrega: string; texto: string }[];
  pontos_de_atencao: { tipo: (typeof TIPOS_ATENCAO)[number]; entrega: string; texto: string }[];
  novidades: { entrega: string; texto: string }[];
};

const texto = { type: "string" };
const lista = (properties: Record<string, unknown>) => ({
  type: "array",
  items: { type: "object", properties, required: Object.keys(properties), additionalProperties: false },
});
export const SCHEMA_COMPARADOR = {
  type: "object",
  properties: {
    resumo: texto,
    avancos: lista({ entrega: texto, texto }),
    pontos_de_atencao: lista({ tipo: { type: "string", enum: [...TIPOS_ATENCAO] }, entrega: texto, texto }),
    novidades: lista({ entrega: texto, texto }),
  },
  required: ["resumo", "avancos", "pontos_de_atencao", "novidades"],
  additionalProperties: false,
};

/** O que vai para o agente de cada análise: o que sai no report, sem cabeçalho nem roadmap (D3, pacote enxuto). */
const resumoDaAnalise = (c: ConteudoAnaliseV2) => ({
  entregas: c.entregas,
  destaques: c.destaques,
  outras_entregas: c.outras_entregas,
  proximos_passos: c.proximos_passos,
  backlog: c.backlog,
  alertas: c.alertas,
});

export type EntradaComparador = {
  /** RN40: data de referência do ciclo atual, para julgar prazo e atraso. */
  data_referencia: string;
  fup_anterior: { data_referencia: string } & ReturnType<typeof resumoDaAnalise>;
  atual: ReturnType<typeof resumoDaAnalise>;
  diferencas: Diferencas;
};

export function entradaDoComparador(
  dataReferencia: string,
  anterior: { data_referencia: string; conteudo: ConteudoAnaliseV2 },
  atual: ConteudoAnaliseV2,
  diferencas: Diferencas,
): EntradaComparador {
  return {
    data_referencia: dataReferencia,
    fup_anterior: { data_referencia: anterior.data_referencia, ...resumoDaAnalise(anterior.conteudo) },
    atual: resumoDaAnalise(atual),
    diferencas,
  };
}

const ehTexto = (v: unknown): v is string => typeof v === "string";

/** RN01: formato fixo, tipos da lista e só entregas ou épicos que existem na FUP anterior ou na atual. */
export function validarComparacao(json: unknown, nomesValidos: Set<string>): TextoComparacao {
  const t = json as Partial<TextoComparacao> | null;
  const itensOk = (xs: unknown) =>
    Array.isArray(xs) && xs.every((x) => x && ehTexto((x as { entrega: unknown }).entrega) && ehTexto((x as { texto: unknown }).texto));
  if (
    !t ||
    !ehTexto(t.resumo) ||
    !itensOk(t.avancos) ||
    !itensOk(t.novidades) ||
    !itensOk(t.pontos_de_atencao) ||
    !t.pontos_de_atencao!.every((p) => TIPOS_ATENCAO.includes(p.tipo))
  ) {
    throw new ErroFormato("comparação fora do formato");
  }
  const citadas = [...t.avancos!, ...t.pontos_de_atencao!, ...t.novidades!].map((x) => x.entrega.trim()).filter(Boolean);
  const fora = citadas.filter((n) => !nomesValidos.has(n));
  if (fora.length) throw new ErroFormato(`cita o que não existe nas duas FUPs: ${fora.join(", ")}`);
  return t as TextoComparacao;
}

/**
 * SPEC-045 (RN48): um ponto de atenção por entrega reaberta, logo depois de "sem atualização". Vale o texto do
 * agente; se faltar, entra o texto padrão. Reabertura que a aplicação não identificou é descartada (D3).
 */
export function garantirReabertas(t: TextoComparacao, reabertas: Diferencas["entregas_reabertas"]): TextoComparacao {
  const pontos = t.pontos_de_atencao;
  const doAgente = pontos.filter((p) => p.tipo === "entrega_reaberta");
  const alertas = reabertas.map(
    ({ entrega, status_atual }) =>
      doAgente.find((p) => p.entrega.trim() === entrega.trim()) ?? {
        tipo: "entrega_reaberta" as const,
        entrega,
        texto: `Já comunicada como Entregue; status atual: ${status_atual ?? "sem status"}.`,
      },
  );
  return {
    ...t,
    pontos_de_atencao: [
      ...pontos.filter((p) => p.tipo === "sem_atualizacao"),
      ...alertas,
      ...pontos.filter((p) => p.tipo !== "sem_atualizacao" && p.tipo !== "entrega_reaberta"),
    ],
  };
}

/** Nomes que o comparador pode citar: entregas e épicos da FUP anterior e da atual. */
export function nomesCitaveis(anterior: Pacote, atual: Pacote): Set<string> {
  return new Set([...anterior.entregas, ...atual.entregas, ...anterior.epicos, ...atual.epicos].map((x) => x.nome.trim()));
}

export async function comparar(
  entrada: EntradaComparador,
  nomesValidos: Set<string>,
  cliente?: ClienteModelo,
): Promise<{ texto: TextoComparacao; uso: UsoDoAgente }> {
  const r = await chamarAgente({
    agente: "comparador",
    entrada,
    schema: SCHEMA_COMPARADOR,
    validar: (json) => validarComparacao(json, nomesValidos),
    cliente,
  });
  return { texto: r.resultado, uso: r.uso };
}
