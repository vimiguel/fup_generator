// Edição de designs pelo servidor (SPEC-028, D15): a API REST do Canva não move nem redimensiona elementos;
// a edição existe só no servidor MCP do Canva (https://api.canva.com/connect/v1/mcp), que aceita o mesmo
// login OAuth do app (Bearer no cabeçalho). Cliente mínimo de JSON-RPC sobre HTTP, sem biblioteca nova.
export const URL_MCP = "https://api.canva.com/connect/v1/mcp";
const VERSAO_PROTOCOLO = "2025-06-18";

export type Ferramenta = { name: string; description?: string; inputSchema?: unknown };
type RespostaRpc = { result?: unknown; error?: { code: number; message: string } };

/** Lê a resposta JSON-RPC, que pode vir como JSON ou como eventos (text/event-stream). */
function lerResposta(texto: string, tipo: string): RespostaRpc {
  if (!tipo.includes("text/event-stream")) return JSON.parse(texto) as RespostaRpc;
  const dados = texto
    .split("\n")
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .filter(Boolean);
  if (dados.length === 0) throw new Error("Canva (edição) respondeu sem dados.");
  return JSON.parse(dados[dados.length - 1]) as RespostaRpc;
}

export class SessaoEdicao {
  private sessao: string | null = null;
  private proximoId = 1;
  private readonly token: string;
  private readonly url: string;

  // Sem "parameter properties": os scripts rodam com o TypeScript nativo do Node, que não as aceita.
  constructor(token: string, url = URL_MCP) {
    this.token = token;
    this.url = url;
  }

  private async enviar(metodo: string, params: unknown, notificacao = false): Promise<unknown> {
    const corpo = notificacao
      ? { jsonrpc: "2.0", method: metodo, params }
      : { jsonrpc: "2.0", id: this.proximoId++, method: metodo, params };
    const resposta = await fetch(this.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": VERSAO_PROTOCOLO,
        ...(this.sessao ? { "Mcp-Session-Id": this.sessao } : {}),
      },
      body: JSON.stringify(corpo),
    });
    const id = resposta.headers.get("mcp-session-id");
    if (id) this.sessao = id;
    // Nunca imprime o token: em erro, só o status.
    if (!resposta.ok) {
      const detalhe = (await resposta.text()).replace(/\s+/g, " ").slice(0, 300);
      throw new Error(`Canva (edição) recusou ${metodo} (${resposta.status})${detalhe ? `: ${detalhe}` : ""}.`);
    }
    if (notificacao) return null;
    const rpc = lerResposta(await resposta.text(), resposta.headers.get("content-type") ?? "");
    if (rpc.error) throw new Error(`Canva (edição) recusou ${metodo}: ${rpc.error.message}`);
    return rpc.result;
  }

  async iniciar(): Promise<void> {
    await this.enviar("initialize", {
      protocolVersion: VERSAO_PROTOCOLO,
      capabilities: {},
      clientInfo: { name: "fup-generator", version: "1.0" },
    });
    await this.enviar("notifications/initialized", {}, true);
  }

  async ferramentas(): Promise<Ferramenta[]> {
    const r = (await this.enviar("tools/list", {})) as { tools: Ferramenta[] };
    return r.tools;
  }

  /** Chama uma ferramenta e devolve o texto da resposta (as ferramentas do Canva respondem em texto/JSON). */
  async chamar(nome: string, argumentos: Record<string, unknown>): Promise<string> {
    const r = (await this.enviar("tools/call", { name: nome, arguments: argumentos })) as {
      content?: { type: string; text?: string }[];
      isError?: boolean;
    };
    const texto = (r.content ?? []).map((c) => c.text ?? "").join("\n");
    if (r.isError) throw new Error(`Canva (edição) recusou ${nome}: ${texto.slice(0, 300)}`);
    return texto;
  }

  // Ferramentas usadas na prova da SPEC-028 (a lista de ferramentas, tools/list, é recusada pelo Canva;
  // as chamadas diretas funcionam). Nomes e campos conferidos na prova.

  /** Copia um design e devolve o id da cópia. */
  async copiar(designId: string): Promise<string> {
    const r = JSON.parse(await this.chamar("copy-design", { design_id: designId })) as { design: { id: string } };
    return r.design.id;
  }

  /** Abre uma edição (transação) no design e devolve o id dela e o conteúdo da página. */
  async abrir(designId: string, motivo: string): Promise<{ transacao: string; conteudo: unknown }> {
    const r = JSON.parse(
      await this.chamar("read-design", {
        design_id: designId,
        open_transaction: true,
        filter: { fields: ["design_content"] },
        user_intent: motivo,
      }),
    ) as { transaction: { transaction_id: string }; design_content: unknown };
    return { transacao: r.transaction.transaction_id, conteudo: r.design_content };
  }

  /** Aplica operações (mover, redimensionar, apagar…) numa página, sem salvar. */
  async aplicar(transacao: string, pagina: number, operacoes: OperacaoEdicao[], motivo: string): Promise<void> {
    await this.chamar("edit-design", {
      transaction_id: transacao,
      page_index: pagina,
      finalize: "keep_open",
      operations: operacoes,
      user_intent: motivo,
    });
  }

  /** Salva (commit) ou descarta as operações aplicadas. */
  async finalizar(transacao: string, pagina: number, acao: "commit" | "cancel", motivo: string): Promise<void> {
    await this.chamar("edit-design", {
      transaction_id: transacao,
      page_index: pagina,
      finalize: acao,
      operations: [],
      user_intent: motivo,
    });
  }
}

export type OperacaoEdicao =
  | { type: "position_element"; locator_id: string; top: number; left: number }
  | { type: "resize_element"; locator_id: string; width: number; height: number }
  | { type: "delete_element"; locator_id: string };
