import { defineConfig } from "vitest/config";

// Testes unitários sem banco e sem internet (SPEC-001).
export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
