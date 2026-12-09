import { describe, expect, it } from "vitest";
import { saudacao } from "./ola";

// Critério [auto] da SPEC-001: ao menos um teste unitário roda no `testar`.
describe("saudacao", () => {
  it("retorna olá mundo", () => {
    expect(saudacao()).toBe("olá mundo");
  });
});
