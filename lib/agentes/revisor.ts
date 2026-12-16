// Agente revisor (SPEC-022, D13): revisão crítica da análise escrita contra o pacote do Notion.
// Prompt: prompts/agente-revisor.md + bases de revisão e de contexto.
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Pacote } from "../notion/pacote";
import { chamarAgente, ErroFormato, type ClienteModelo, type UsoDoAgente } from "./cliente";

export const CRITICIDADES = ["alta", "media", "baixa"] as const;

const ESFORCOS = ["low", "medium", "high", "xhigh", "max"] as const;
/** Raciocínio do revisor (SPEC-023): ESFORCO_AGENTE_REVISOR; padrão "high" (D13). */
export function esforcoDoRevisor(): (typeof ESFORCOS)[number] {
  const v = process.env.ESFORCO_AGENTE_REVISOR?.trim() as (typeof ESFORCOS)[number] | undefined;
  return v && ESFORCOS.includes(v) ? v : "high";
}

export type Revisao = {
  ajustes: { criticidade: (typeof CRITICIDADES)[number]; onde: string; problema: string; sugestao: string }[];
  pontos_de_melhoria: string[];
  jogo_politico: string[];
  pronta_para_enviar: boolean;
  resumo: string;
};

const texto = { type: "string" };
const listaDeTexto = { type: "array", items: texto };
export const SCHEMA_REVISOR = {
  type: "object",
  properties: {
    ajustes: {
      type: "array",
      items: {
        type: "object",
        properties: { criticidade: { type: "string", enum: [...CRITICIDADES] }, onde: texto, problema: texto, sugestao: texto },
        required: ["criticidade", "onde", "problema", "sugestao"],
        additionalProperties: false,
      },
    },
    pontos_de_melhoria: listaDeTexto,
    jogo_politico: listaDeTexto,
    pronta_para_enviar: { type: "boolean" },
    resumo: texto,
  },
  required: ["ajustes", "pontos_de_melhoria", "jogo_politico", "pronta_para_enviar", "resumo"],
  additionalProperties: false,
};

const ehTexto = (v: unknown): v is string => typeof v === "string";

export function validarRevisao(json: unknown): Revisao {
  const r = json as Partial<Revisao> | null;
  if (
    !r ||
    !Array.isArray(r.ajustes) ||
    !r.ajustes.every((a) => a && CRITICIDADES.includes(a.criticidade) && [a.onde, a.problema, a.sugestao].every(ehTexto)) ||
    !Array.isArray(r.pontos_de_melhoria) ||
    !r.pontos_de_melhoria.every(ehTexto) ||
    !Array.isArray(r.jogo_politico) ||
    !r.jogo_politico.every(ehTexto) ||
    typeof r.pronta_para_enviar !== "boolean" ||
    !ehTexto(r.resumo)
  ) {
    throw new ErroFormato("revisão fora do formato");
  }
  return r as Revisao;
}

/** D3: a análise como vai para o report e o pacote enxuto (sem stakeholders nem página bruta). */
/** RN40: `dataReferencia` é a data de referência do ciclo, usada para julgar prazo e atraso. */
export function entradaDoRevisor(analise: ConteudoAnaliseV2, pacote: Pacote, dataReferencia: string) {
  const { cabecalho, entregas, destaques, outras_entregas, proximos_passos, backlog, alertas } = analise;
  return {
    analise: { cabecalho, entregas, destaques, outras_entregas, proximos_passos, backlog, alertas },
    pacote: { periodo: pacote.periodo, entregas: pacote.entregas, vazios: pacote.vazios },
    data_referencia: dataReferencia,
  };
}

export async function revisar(
  analise: ConteudoAnaliseV2,
  pacote: Pacote,
  dataReferencia: string,
  cliente?: ClienteModelo,
): Promise<{ revisao: Revisao; uso: UsoDoAgente }> {
  const r = await chamarAgente({
    agente: "revisor",
    entrada: entradaDoRevisor(analise, pacote, dataReferencia),
    schema: SCHEMA_REVISOR,
    validar: validarRevisao,
    esforco: esforcoDoRevisor(), // D13; configurável (SPEC-023).
    cliente,
  });
  return { revisao: r.resultado, uso: r.uso };
}
