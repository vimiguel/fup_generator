import { expect, it } from "vitest";

// Teste propositalmente quebrado (critério 3 da SPEC-001). Este PR não deve ser mergeado.
it("falha de propósito", () => {
  expect(1).toBe(2);
});
