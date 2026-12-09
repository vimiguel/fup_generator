import { afterEach, describe, expect, it, vi } from "vitest";

// Critério [auto] da SPEC-003.
describe("lib/db sem DATABASE_URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("falha ao carregar com mensagem clara", async () => {
    vi.stubEnv("DATABASE_URL", "");
    await expect(import("./db")).rejects.toThrow(/DATABASE_URL não definida/);
  });
});
