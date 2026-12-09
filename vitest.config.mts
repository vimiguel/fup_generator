import { defineConfig } from "vitest/config";

// testar: testes unitários sem banco e sem internet (SPEC-001).
export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**", "**/*.banco.test.ts"],
  },
});
