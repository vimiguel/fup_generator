import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";
import { COOKIE_SESSAO, criarToken } from "./lib/sessao";

const SENHA = "senha-de-teste";

function requisicao(caminho: string, cookie?: string) {
  const headers = cookie ? { cookie: `${COOKIE_SESSAO}=${cookie}` } : undefined;
  return new NextRequest(new URL(caminho, "https://app.exemplo"), { headers });
}

function vaiParaEntrar(resposta: Response) {
  const destino = resposta.headers.get("location") ?? "";
  return resposta.status >= 300 && resposta.status < 400 && new URL(destino).pathname === "/entrar";
}

// Critérios [auto] da SPEC-004.
describe("proxy (senha única)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sem cookie, / redireciona para /entrar", async () => {
    vi.stubEnv("APP_PASSWORD", SENHA);
    const resposta = await proxy(requisicao("/"));
    expect(vaiParaEntrar(resposta)).toBe(true);
    expect(new URL(resposta.headers.get("location")!).searchParams.get("de")).toBe("/");
  });

  it("sem cookie, /api/* responde 401", async () => {
    vi.stubEnv("APP_PASSWORD", SENHA);
    const resposta = await proxy(requisicao("/api/qualquer"));
    expect(resposta.status).toBe(401);
  });

  it("com cookie adulterado, / redireciona para /entrar", async () => {
    vi.stubEnv("APP_PASSWORD", SENHA);
    const token = await criarToken(SENHA);
    const adulterado = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
    expect(vaiParaEntrar(await proxy(requisicao("/", adulterado)))).toBe(true);
  });

  it("com cookie válido, deixa passar", async () => {
    vi.stubEnv("APP_PASSWORD", SENHA);
    const resposta = await proxy(requisicao("/", await criarToken(SENHA)));
    expect(resposta.headers.get("x-middleware-next")).toBe("1");
  });

  it("sem APP_PASSWORD, bloqueia mesmo com cookie (falha fechada)", async () => {
    vi.stubEnv("APP_PASSWORD", "");
    expect(vaiParaEntrar(await proxy(requisicao("/", await criarToken(SENHA))))).toBe(true);
  });

  it("/entrar fica liberada", async () => {
    vi.stubEnv("APP_PASSWORD", SENHA);
    const resposta = await proxy(requisicao("/entrar"));
    expect(resposta.headers.get("x-middleware-next")).toBe("1");
  });
});
