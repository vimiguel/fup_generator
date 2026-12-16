// Chamada a um agente da análise (SPEC-021, D1, D13). Cada agente tem prompt (de prompts/) e modelo
// (variável de ambiente) próprios. Saída em JSON fixo (D3), validada; fora do formato: 1 nova tentativa.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";

export type NomeAgente = "sinais" | "redator" | "revisor" | "comparador";

/** Configuração ausente (chave ou modelo). A mensagem nunca traz o valor da chave. */
export class ErroConfiguracaoAgente extends Error {}
/** O agente não respondeu no formato esperado, recusou ou a API falhou. */
export class ErroAgente extends Error {}
/** Resposta fora do formato: dispara a nova tentativa. */
export class ErroFormato extends Error {}

export type UsoDoAgente = {
  agente: NomeAgente;
  modelo: string;
  entrada: number;
  saida: number;
  cache_lido: number;
  cache_criado: number;
  ms: number;
  tentativas: number;
};

/** Só o que usamos do cliente da Anthropic: os testes trocam por um modelo simulado. */
export type ClienteModelo = {
  messages: { create(params: Anthropic.MessageCreateParamsNonStreaming): Promise<Anthropic.Message> };
};

const VARIAVEL: Record<NomeAgente, string> = {
  sinais: "MODELO_AGENTE_SINAIS",
  redator: "MODELO_AGENTE_REDATOR",
  revisor: "MODELO_AGENTE_REVISOR",
  comparador: "MODELO_AGENTE_COMPARADOR", // SPEC-038
};

/** Prompts e bases de cada agente (prompts/, sincronizados do Notion). */
const ARQUIVOS: Record<NomeAgente, string[]> = {
  sinais: ["agente-sinais.md", "kb-contexto-e-estrutura-da-fup.md"],
  redator: ["agente-redator.md", "kb-contexto-e-estrutura-da-fup.md"],
  revisor: ["agente-revisor.md", "kb-revisao-da-fup.md", "kb-contexto-e-estrutura-da-fup.md"],
  comparador: ["agente-comparador.md", "kb-contexto-e-estrutura-da-fup.md"], // SPEC-038
};

const cacheTexto = new Map<NomeAgente, string>();
/** Texto fixo do agente: o prompt seguido das bases. Igual em toda chamada (vai em cache). */
export function textoFixo(agente: NomeAgente): string {
  if (!cacheTexto.has(agente)) {
    const partes = ARQUIVOS[agente].map((f) => readFileSync(join(process.cwd(), "prompts", f), "utf8"));
    cacheTexto.set(agente, partes.join("\n\n---\n\n"));
  }
  return cacheTexto.get(agente)!;
}

export function modeloDoAgente(agente: NomeAgente): string {
  const modelo = process.env[VARIAVEL[agente]]?.trim();
  if (!modelo) throw new ErroConfiguracaoAgente(`${VARIAVEL[agente]} não definida (modelo em .env.example).`);
  return modelo;
}

let clientePadrao: ClienteModelo | null = null;
export function criarClienteModelo(): ClienteModelo {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new ErroConfiguracaoAgente("ANTHROPIC_API_KEY não definida (modelo em .env.example).");
  }
  clientePadrao ??= new Anthropic({ timeout: 120_000, maxRetries: 2 });
  return clientePadrao;
}

type Chamada<T> = {
  agente: NomeAgente;
  entrada: unknown;
  schema: Record<string, unknown>;
  /** Confere o JSON devolvido; lança ErroFormato se não servir (RN01). */
  validar: (json: unknown) => T;
  maxTokens?: number;
  esforco?: "low" | "medium" | "high" | "xhigh" | "max";
  cliente?: ClienteModelo;
};

export async function chamarAgente<T>(c: Chamada<T>): Promise<{ resultado: T; uso: UsoDoAgente }> {
  const modelo = modeloDoAgente(c.agente);
  const cliente = c.cliente ?? criarClienteModelo();
  const params: Anthropic.MessageCreateParamsNonStreaming = {
    model: modelo,
    max_tokens: c.maxTokens ?? 16_000,
    // Texto fixo (prompt + base) em cache: só o JSON de entrada muda a cada chamada (D13).
    system: [{ type: "text", text: textoFixo(c.agente), cache_control: { type: "ephemeral" } }],
    // D3: o LLM recebe só o JSON enxuto, nunca a página bruta do Notion.
    messages: [{ role: "user", content: JSON.stringify(c.entrada) }],
    output_config: { format: { type: "json_schema", schema: c.schema }, ...(c.esforco ? { effort: c.esforco } : {}) },
  };

  const inicio = Date.now();
  const uso: UsoDoAgente = { agente: c.agente, modelo, entrada: 0, saida: 0, cache_lido: 0, cache_criado: 0, ms: 0, tentativas: 0 };
  let ultimoProblema = "";
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    uso.tentativas = tentativa;
    let resposta: Anthropic.Message;
    try {
      resposta = await cliente.messages.create(params);
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) {
        throw new ErroConfiguracaoAgente("A chave da Anthropic foi recusada. Avise quem administra a aplicação.");
      }
      if (e instanceof Anthropic.APIError) {
        throw new ErroAgente(`O agente ${c.agente} não respondeu agora (${e.status ?? "sem resposta"}). Tente de novo.`);
      }
      throw e;
    }
    uso.entrada += resposta.usage.input_tokens;
    uso.saida += resposta.usage.output_tokens;
    uso.cache_lido += resposta.usage.cache_read_input_tokens ?? 0;
    uso.cache_criado += resposta.usage.cache_creation_input_tokens ?? 0;

    if (resposta.stop_reason === "refusal") {
      throw new ErroAgente(`O agente ${c.agente} recusou responder. Revise o conteúdo do Notion e gere de novo.`);
    }
    try {
      if (resposta.stop_reason === "max_tokens") throw new ErroFormato("resposta cortada pelo limite de tamanho");
      const texto = resposta.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");
      let json: unknown;
      try {
        json = JSON.parse(texto);
      } catch {
        throw new ErroFormato("resposta não é JSON");
      }
      const resultado = c.validar(json);
      uso.ms = Date.now() - inicio;
      return { resultado, uso };
    } catch (e) {
      if (!(e instanceof ErroFormato)) throw e;
      ultimoProblema = e.message;
    }
  }
  throw new ErroAgente(`O agente ${c.agente} respondeu fora do formato duas vezes (${ultimoProblema}). Gere de novo.`);
}
