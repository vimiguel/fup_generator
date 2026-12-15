import { describe, expect, it } from "vitest";
import { cifrar, decifrar, ErroCifra } from "./cifra";

// SPEC-028, critério [auto]: cifrado e decifrado com a chave volta igual; com outra chave, falha.
const CHAVE = "uma-chave-de-teste-bem-longa";

describe("cifra dos tokens do Canva (D14)", () => {
  it("decifra com a mesma chave e devolve o texto original", () => {
    const guardado = cifrar("token-secreto", CHAVE);
    expect(guardado).not.toContain("token-secreto");
    expect(decifrar(guardado, CHAVE)).toBe("token-secreto");
  });

  it("cifra o mesmo texto de jeitos diferentes a cada vez", () => {
    expect(cifrar("x", CHAVE)).not.toBe(cifrar("x", CHAVE));
  });

  it("falha com outra chave", () => {
    const guardado = cifrar("token-secreto", CHAVE);
    expect(() => decifrar(guardado, "outra-chave-tambem-longa")).toThrow(ErroCifra);
  });

  it("falha com texto adulterado", () => {
    const partes = cifrar("token-secreto", CHAVE).split(".");
    partes[3] = Buffer.from("outro").toString("base64url");
    expect(() => decifrar(partes.join("."), CHAVE)).toThrow(ErroCifra);
  });

  it("recusa chave ausente ou curta", () => {
    expect(() => cifrar("x", "")).toThrow(ErroCifra);
    expect(() => cifrar("x", "curta")).toThrow(ErroCifra);
  });
});
