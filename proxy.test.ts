import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";
import { COOKIE_SESSAO, criarToken } from "./lib/sessao";
import { gerarHash } from "./lib/senha";

const SEGREDO = "segredo-de-teste";
const ID = "4f0c2a7e-1b2c-4d3e-8f90-123456789abc";
const token = () => criarToken(ID, gerarHash("x"));

function requisicao(caminho: string, cookie?: string) {
  const headers = cookie ? { cookie: `${COOKIE_SESSAO}=${cookie}` } : undefined;
  return new NextRequest(new URL(caminho, "https://app.exemplo"), { headers });
}

function vaiParaEntrar(resposta: Response) {
  const destino = resposta.headers.get("location") ?? "";
  return resposta.status >= 300 && resposta.status < 400 && new URL(destino).pathname === "/entrar";
}

// Critérios [auto] da SPEC-004, mantidos na SPEC-041 (D16).
describe("proxy (login por e-mail)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sem cookie, / redireciona para /entrar", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const resposta = await proxy(requisicao("/"));
    expect(vaiParaEntrar(resposta)).toBe(true);
    expect(new URL(resposta.headers.get("location")!).searchParams.get("de")).toBe("/");
  });

  it("sem cookie, /api/* responde 401", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const resposta = await proxy(requisicao("/api/qualquer"));
    expect(resposta.status).toBe(401);
  });

  it("com cookie adulterado, / redireciona para /entrar", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const t = token();
    const adulterado = t.slice(0, -1) + (t.endsWith("a") ? "b" : "a");
    expect(vaiParaEntrar(await proxy(requisicao("/", adulterado)))).toBe(true);
  });

  it("com cookie válido, deixa passar", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const resposta = await proxy(requisicao("/", token()));
    expect(resposta.headers.get("x-middleware-next")).toBe("1");
  });

  it("sem SESSAO_SEGREDO, bloqueia mesmo com cookie (falha fechada)", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const t = token();
    vi.stubEnv("SESSAO_SEGREDO", "");
    expect(vaiParaEntrar(await proxy(requisicao("/", t)))).toBe(true);
  });

  it("SESSAO_SEGREDO trocado: cookie antigo vai para /entrar e /api/* recebe 401", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const t = token();
    vi.stubEnv("SESSAO_SEGREDO", "outro-segredo");
    expect(vaiParaEntrar(await proxy(requisicao("/", t)))).toBe(true);
    expect((await proxy(requisicao("/api/qualquer", t))).status).toBe(401);
  });

  it("/entrar fica liberada", async () => {
    vi.stubEnv("SESSAO_SEGREDO", SEGREDO);
    const resposta = await proxy(requisicao("/entrar"));
    expect(resposta.headers.get("x-middleware-next")).toBe("1");
  });
});
