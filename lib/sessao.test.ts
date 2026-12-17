import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gerarHash } from "./senha";
import { acessoConfigurado, criarToken, destinoSeguro, lerToken, VALIDADE_SEGUNDOS } from "./sessao";

const ID = "4f0c2a7e-1b2c-4d3e-8f90-123456789abc";
const HASH = gerarHash("senha-de-teste");

// Critérios [auto] da SPEC-041 (sessão por usuário, D16).
describe("sessão (SPEC-041)", () => {
  beforeEach(() => vi.stubEnv("SESSAO_SEGREDO", "segredo-de-teste"));
  afterEach(() => vi.unstubAllEnvs());

  it("lê o usuário do cookie que ela mesma criou", () => {
    expect(lerToken(criarToken(ID, HASH))?.usuario_id).toBe(ID);
  });

  it("cookie não leva a senha nem o hash", () => {
    const token = criarToken(ID, HASH);
    expect(token).not.toContain("senha-de-teste");
    expect(token).not.toContain(HASH.split("$")[2]);
  });

  it("recusa cookie adulterado", () => {
    const token = criarToken(ID, HASH);
    const outro = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
    expect(lerToken(outro)).toBeNull();
    expect(lerToken(token.replace(ID, "outro-usuario"))).toBeNull();
    expect(lerToken("lixo")).toBeNull();
  });

  it("SESSAO_SEGREDO trocado derruba as sessões", () => {
    const token = criarToken(ID, HASH);
    vi.stubEnv("SESSAO_SEGREDO", "outro-segredo");
    expect(lerToken(token)).toBeNull();
  });

  it("vale 7 dias", () => {
    const agora = Date.now();
    const token = criarToken(ID, HASH, agora);
    expect(VALIDADE_SEGUNDOS).toBe(7 * 24 * 60 * 60);
    expect(lerToken(token, agora + (VALIDADE_SEGUNDOS - 60) * 1000)).not.toBeNull();
    expect(lerToken(token, agora + (VALIDADE_SEGUNDOS + 1) * 1000)).toBeNull();
  });

  it("senha trocada muda a marca do cookie", () => {
    const antes = lerToken(criarToken(ID, HASH))!.marca;
    const depois = lerToken(criarToken(ID, gerarHash("nova")))!.marca;
    expect(antes).not.toBe(depois);
  });

  it("sem SESSAO_SEGREDO nada é válido (falha fechada)", () => {
    const token = criarToken(ID, HASH);
    vi.stubEnv("SESSAO_SEGREDO", "");
    expect(acessoConfigurado()).toBe(false);
    expect(lerToken(token)).toBeNull();
    expect(() => criarToken(ID, HASH)).toThrow();
  });

  it("destino só para caminhos internos", () => {
    expect(destinoSeguro("/ciclos/1")).toBe("/ciclos/1");
    expect(destinoSeguro("//site.com")).toBe("/");
    expect(destinoSeguro("/\\site.com")).toBe("/");
    expect(destinoSeguro("https://site.com")).toBe("/");
    expect(destinoSeguro(undefined)).toBe("/");
  });
});
