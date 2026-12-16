// Agente redator (SPEC-021, D13): texto executivo para C-levels a partir dos sinais. Toda entrega ou
// épico citado precisa existir no pacote (RN01). Prompt: prompts/agente-redator.md.
import { conferirLimites, descreverExcesso, LIMITES, type Excesso } from "../canva/limites";
import { chamarAgente, ErroAgente, ErroFormato, type ClienteModelo, type UsoDoAgente } from "./cliente";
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
  /** RN36: limites de caracteres por campo e de itens por bloco no modelo da FUP. */
  limites?: typeof LIMITES;
  /** SPEC-033: na reescrita, o texto anterior e os itens a encurtar. */
  texto_anterior?: TextoRedator;
  reescrever?: { bloco: string; item: number | null; campo: string | null; limite: number }[];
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

const paraConferir = (t: TextoRedator) => ({
  destaques: t.destaques,
  outras_entregas: t.outras_entregas,
  proximos_passos: t.proximos_passos,
  backlog: t.backlog,
});

/** SPEC-033: troca só os itens apontados pelo excesso; o resto fica como o redator escreveu antes. */
export function aplicarReescrita(antes: TextoRedator, depois: TextoRedator, excessos: Excesso[]): TextoRedator {
  const r: TextoRedator = { ...antes };
  for (const e of excessos) {
    if (e.item === null) {
      (r as Record<string, unknown>)[e.bloco] = depois[e.bloco]; // bloco com itens demais: vale o bloco novo
    } else if (e.bloco === "backlog") {
      const epico = antes.backlog[e.item].epico;
      const novo = depois.backlog.find((b) => b.epico === epico);
      if (novo) r.backlog = r.backlog.map((b) => (b.epico === epico ? novo : b));
    } else {
      const lista = depois[e.bloco] as { entrega: string }[];
      const velho = (antes[e.bloco] as { entrega: string }[])[e.item];
      const novo = lista[e.item]?.entrega === velho.entrega ? lista[e.item] : lista.find((x) => x.entrega === velho.entrega);
      if (novo) (r as Record<string, unknown>)[e.bloco] = (r[e.bloco] as unknown[]).map((x, i) => (i === e.item ? novo : x));
    }
  }
  return r;
}

export async function escreverTexto(
  entrada: EntradaRedator,
  cliente?: ClienteModelo,
): Promise<{ texto: TextoRedator; uso: UsoDoAgente[] }> {
  const comLimites = { ...entrada, limites: LIMITES };
  const r = await chamarAgente({
    agente: "redator",
    entrada: comLimites,
    schema: SCHEMA_REDATOR,
    validar: (json) => validarRedator(json, entrada),
    cliente,
  });
  // RN36: a aplicação confere os tamanhos sem LLM; dentro do limite, nenhuma chamada extra.
  const excessos = conferirLimites(paraConferir(r.resultado));
  if (!excessos.length) return { texto: r.resultado, uso: [r.uso] };

  // RN36 e D13: uma reescrita só, numa chamada, apenas dos itens que passaram.
  const reescrita = await chamarAgente({
    agente: "redator",
    entrada: {
      ...comLimites,
      texto_anterior: r.resultado,
      reescrever: excessos.map(({ bloco, item, campo, limite }) => ({ bloco, item, campo, limite })),
    },
    schema: SCHEMA_REDATOR,
    validar: (json) => validarRedator(json, entrada),
    cliente,
  });
  const texto = aplicarReescrita(r.resultado, reescrita.resultado, excessos);
  const restantes = conferirLimites(paraConferir(texto));
  if (restantes.length) {
    const lista = restantes.map((e) => descreverExcesso(e, e.bloco === "backlog" && e.item !== null ? texto.backlog[e.item]?.epico : undefined));
    throw new ErroAgente(`O texto passou do limite do Canva mesmo depois de reescrito (RN36): ${lista.join("; ")}. Gere de novo.`);
  }
  return { texto, uso: [r.uso, reescrita.uso] };
}
