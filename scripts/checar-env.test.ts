import { describe, expect, it } from "vitest";
import { mensagemDeErro, variaveisFaltando } from "./checar-env.mjs";

// SPEC-002, caso de borda: variável ausente falha no build com mensagem clara.
describe("checar-env", () => {
  it("aponta as variáveis ausentes ou vazias", () => {
    expect(variaveisFaltando({ DATABASE_URL: "x", DATABASE_URL_UNPOOLED: " ", APP_PASSWORD: "z" })).toEqual([
      "DATABASE_URL_UNPOOLED",
    ]);
  });

  it("não acusa nada quando todas existem", () => {
    expect(variaveisFaltando({ DATABASE_URL: "x", DATABASE_URL_UNPOOLED: "y", APP_PASSWORD: "z" })).toEqual([]);
  });

  it("mensagem cita o nome e onde cadastrar", () => {
    const msg = mensagemDeErro(["DATABASE_URL"]);
    expect(msg).toContain("DATABASE_URL");
    expect(msg).toContain("Environment Variables");
  });
});
