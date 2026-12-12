// Critérios [auto] da SPEC-014 sobre a leitura do Notion, sem internet.
import { describe, expect, it } from "vitest";
import { ErroConexaoNotion, ErroConfiguracaoNotion, VERSAO_API_NOTION, criarLeitorNotion } from "./api";

const CHAVE = "segredo-de-teste-123";

describe("leitor do Notion (SPEC-014)", () => {
  it("sem NOTION_API_KEY: erro de configuração, sem chamar o Notion", async () => {
    let chamou = false;
    const ler = criarLeitorNotion({
      chave: "",
      pausaMs: 0,
      fetch: async () => {
        chamou = true;
        return new Response("{}");
      },
    });
    await expect(ler("/pages/x")).rejects.toBeInstanceOf(ErroConfiguracaoNotion);
    expect(chamou).toBe(false);
  });

  it("envia a chave e a versão da API e devolve status e corpo", async () => {
    let cabecalhos: Headers | undefined;
    const ler = criarLeitorNotion({
      chave: CHAVE,
      pausaMs: 0,
      fetch: async (_url, init) => {
        cabecalhos = new Headers(init?.headers);
        return new Response(JSON.stringify({ object: "page" }), { status: 200 });
      },
    });
    expect(await ler("/pages/x")).toEqual({ status: 200, corpo: { object: "page" } });
    expect(cabecalhos?.get("Authorization")).toBe(`Bearer ${CHAVE}`);
    expect(cabecalhos?.get("Notion-Version")).toBe(VERSAO_API_NOTION);
  });

  it("erro de rede ou tempo esgotado vira erro de conexão, sem expor a chave", async () => {
    const ler = criarLeitorNotion({
      chave: CHAVE,
      pausaMs: 0,
      fetch: async () => {
        throw new Error(`falhou com Bearer ${CHAVE}`);
      },
    });
    const erro = await ler("/pages/x").catch((e: Error) => e);
    expect(erro).toBeInstanceOf(ErroConexaoNotion);
    expect((erro as Error).message).not.toContain(CHAVE);
  });

  it("demora acima do limite vira erro de conexão", async () => {
    const ler = criarLeitorNotion({
      chave: CHAVE,
      pausaMs: 0,
      tempoLimiteMs: 20,
      fetch: (_url, init) =>
        new Promise((_ok, falha) => init?.signal?.addEventListener("abort", () => falha(new Error("abort")))),
    });
    await expect(ler("/pages/x")).rejects.toBeInstanceOf(ErroConexaoNotion);
  });

  it.each([429, 500, 503])("status %s vira erro de conexão", async (status) => {
    const ler = criarLeitorNotion({ chave: CHAVE, pausaMs: 0, fetch: async () => new Response("{}", { status }) });
    await expect(ler("/pages/x")).rejects.toBeInstanceOf(ErroConexaoNotion);
  });

  it("chave recusada (401) vira erro de configuração", async () => {
    const ler = criarLeitorNotion({ chave: CHAVE, pausaMs: 0, fetch: async () => new Response("{}", { status: 401 }) });
    await expect(ler("/pages/x")).rejects.toBeInstanceOf(ErroConfiguracaoNotion);
  });
});
