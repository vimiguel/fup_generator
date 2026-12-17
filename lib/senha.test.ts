import { describe, expect, it } from "vitest";
import { conferirHash, gerarHash, marcaDaSenha, normalizarEmail } from "./senha";

// SPEC-041 (D16, RN42, RN43).
describe("senha", () => {
  it("hash confere com a senha certa e recusa a errada", () => {
    const hash = gerarHash("abc123");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash).not.toContain("abc123");
    expect(conferirHash("abc123", hash)).toBe(true);
    expect(conferirHash("abc124", hash)).toBe(false);
  });

  it("mesma senha gera hashes diferentes (sal por senha)", () => {
    expect(gerarHash("abc")).not.toBe(gerarHash("abc"));
  });

  it("sem usuário (hash nulo) nunca confere", () => {
    expect(conferirHash("qualquer", null)).toBe(false);
    expect(conferirHash("qualquer", "lixo")).toBe(false);
  });

  it("marca muda quando o hash muda", () => {
    expect(marcaDaSenha(gerarHash("a"))).not.toBe(marcaDaSenha(gerarHash("a")));
  });

  it("RN42: e-mail em minúsculas e sem espaços nas pontas", () => {
    expect(normalizarEmail("  Fulano@Empresa.COM ")).toBe("fulano@empresa.com");
  });
});
