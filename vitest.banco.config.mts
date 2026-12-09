import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";

// testar:completo: checagens com banco (SPEC-003), contra a branch development.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  test: {
    include: ["**/*.banco.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
