// Agente redator (SPEC-021, D13): texto executivo para C-levels a partir dos sinais. Toda entrega ou
// épico citado precisa existir no pacote (RN01). Prompt: prompts/agente-redator.md.
import { chamarAgente, ErroFormato, type ClienteModelo, type UsoDoAgente } from "./cliente";
import type { Sinais } from "./sinais";

export type TextoRedator = {
  destaques: { entrega: string; titulo: string; descricao: string }[];
  outras_entregas: { entrega: string; texto: string }[];
  proximos_passos: { entrega: string; titulo: string; descricao: string }[];
  backlog: { epico: string; descricao: string }[];
  alertas: { entrega: string | null; texto: string }[];
};

const texto = { type: "string" };
const lista = (properties: Record<string, unknown>) => ({
  type: "array",
  items: { type: "object", properties, required: Object.keys(properties), additionalProperties: false },
});
export const SCHEMA_REDATOR = {
  type: "object",
  properties: {
    destaques: lista({ entrega: texto, titulo: texto, descricao: texto }),
    outras_entregas: lista({ entrega: texto, texto }),
    proximos_passos: lista({ entrega: texto, titulo: texto, descricao: texto }),
    backlog: lista({ epico: texto, descricao: texto }),
    alertas: lista({ entrega: { anyOf: [{ type: "string" }, { type: "null" }] }, texto }),
  },
  required: ["destaques", "outras_entregas", "proximos_passos", "backlog", "alertas"],
  additionalProperties: false,
};

export type EntradaRedator = {
  cabecalho: { projeto: string; krs: string[]; foco: string; prioridades: string[] };
  quantidade_entregas: number;
  sinais: Sinais[];
  backlog: string[];
  epicos_sem_prazo: string[];
};

/** RN01: recusa entrega ou épico que não estão no pacote. */
export function validarRedator(json: unknown, entrada: EntradaRedator): TextoRedator {
  const t = json as TextoRedator | null;
  if (!t || !["destaques", "outras_entregas", "proximos_passos", "backlog", "alertas"].every((k) => Array.isArray((t as Record<string, unknown>)[k]))) {
    throw new ErroFormato("texto fora do formato");
  }
  const entregas = new Set(entrada.sinais.map((s) => s.entrega));
  const epicos = new Set(entrada.backlog);
  const citadas = [...t.destaques, ...t.outras_entregas, ...t.proximos_passos].map((x) => x.entrega);
  const fora = citadas.filter((n) => !entregas.has(n));
  for (const a of t.alertas) if (a.entrega !== null && !entregas.has(a.entrega) && !epicos.has(a.entrega)) fora.push(a.entrega);
  for (const b of t.backlog) if (!epicos.has(b.epico)) fora.push(b.epico);
  if (fora.length) throw new ErroFormato(`cita o que não está no pacote: ${fora.join(", ")}`);
  return t;
}

export async function escreverTexto(
  entrada: EntradaRedator,
  cliente?: ClienteModelo,
): Promise<{ texto: TextoRedator; uso: UsoDoAgente }> {
  const r = await chamarAgente({
    agente: "redator",
    entrada,
    schema: SCHEMA_REDATOR,
    validar: (json) => validarRedator(json, entrada),
    cliente,
  });
  return { texto: r.resultado, uso: r.uso };
}
