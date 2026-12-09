import { afterAll, describe, expect, it } from "vitest";
import { contarProjetos, db } from "./db";

// Checagem com banco (testar:completo), contra a branch development do Neon.
describe("banco (development)", () => {
  afterAll(async () => {
    await db.$disconnect();
  });

  it("consulta a tabela projeto", async () => {
    expect(await contarProjetos()).toBeGreaterThanOrEqual(0);
  });

  it("tem as 3 tabelas e o índice de uma análise aprovada por projeto/ciclo", async () => {
    const tabelas = await db.$queryRaw<{ tablename: string }[]>`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`;
    expect(tabelas.map((t) => t.tablename)).toEqual(
      expect.arrayContaining(["analise", "ciclo_fup", "projeto"]),
    );
    const indices = await db.$queryRaw<{ indexname: string }[]>`
      SELECT indexname FROM pg_indexes WHERE tablename = 'analise'`;
    expect(indices.map((i) => i.indexname)).toContain("analise_uma_aprovada_por_projeto_ciclo");
  });
});
