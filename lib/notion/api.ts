// Leitura do Notion pela API oficial (SPEC-014, D2, D4). Só leitura; sem biblioteca nova.
// A chave (NOTION_API_KEY) fica só neste módulo: nunca vai para tela, log ou mensagem.

export const VERSAO_API_NOTION = "2025-09-03";
const URL_BASE = "https://api.notion.com/v1";

/** Resposta crua de uma leitura: status HTTP e o corpo em JSON. */
export type RespostaNotion = { status: number; corpo: Record<string, unknown> };

/** Lê um caminho da API (ex.: "/pages/<id>"). Com `corpo`, faz uma consulta (POST, ex.: "/data_sources/<id>/query"),
 *  que continua sendo só leitura. Os testes trocam por respostas simuladas. */
export type LeitorNotion = (caminho: string, corpo?: Record<string, unknown>) => Promise<RespostaNotion>;

/** Falta a chave ou ela foi recusada: problema de configuração, não do analista. */
export class ErroConfiguracaoNotion extends Error {}

/** Notion fora do ar, lento ou limitando chamadas. */
export class ErroConexaoNotion extends Error {}

type Opcoes = {
  chave?: string;
  fetch?: typeof fetch;
  /** Tempo máximo de cada chamada. */
  tempoLimiteMs?: number;
  /** Intervalo mínimo entre o início de duas chamadas: o Notion aceita cerca de 3 por segundo.
   *  As chamadas podem correr ao mesmo tempo; só a saída de cada uma é espaçada. */
  pausaMs?: number;
};

export function criarLeitorNotion(opcoes: Opcoes = {}): LeitorNotion {
  const chave = opcoes.chave ?? process.env.NOTION_API_KEY;
  const buscar = opcoes.fetch ?? fetch;
  const tempoLimiteMs = opcoes.tempoLimiteMs ?? 10_000;
  const pausaMs = opcoes.pausaMs ?? 340;
  let proximaSaida = 0;

  return async (caminho, corpo) => {
    if (!chave) {
      throw new ErroConfiguracaoNotion("NOTION_API_KEY não definida (modelo em .env.example).");
    }
    if (pausaMs > 0) {
      const agora = Date.now();
      const espera = Math.max(0, proximaSaida - agora);
      proximaSaida = Math.max(agora, proximaSaida) + pausaMs;
      if (espera > 0) await new Promise((r) => setTimeout(r, espera));
    }

    let resposta: Response;
    try {
      resposta = await buscar(`${URL_BASE}${caminho}`, {
        method: corpo ? "POST" : "GET",
        headers: {
          Authorization: `Bearer ${chave}`,
          "Notion-Version": VERSAO_API_NOTION,
          ...(corpo ? { "Content-Type": "application/json" } : {}),
        },
        body: corpo ? JSON.stringify(corpo) : undefined,
        signal: AbortSignal.timeout(tempoLimiteMs),
        cache: "no-store",
      });
    } catch {
      // Rede, DNS ou tempo esgotado. A mensagem original não é repassada (pode citar cabeçalhos).
      throw new ErroConexaoNotion("Não foi possível falar com o Notion.");
    }

    if (resposta.status === 401) throw new ErroConfiguracaoNotion("A chave da integração com o Notion foi recusada.");
    if (resposta.status === 429 || resposta.status >= 500) {
      throw new ErroConexaoNotion("O Notion não respondeu agora.");
    }

    let lido: Record<string, unknown> = {};
    try {
      lido = (await resposta.json()) as Record<string, unknown>;
    } catch {
      throw new ErroConexaoNotion("Resposta inesperada do Notion.");
    }
    return { status: resposta.status, corpo: lido };
  };
}
