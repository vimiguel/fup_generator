// Critério [auto] da SPEC-013 sobre a migração, sem banco: a ordem do SQL protege os dados.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("prisma/migrations/20261212120000_trimestre_do_projeto/migration.sql", "utf8");

describe("migração dos trimestres (SPEC-013)", () => {
  it("copia os IDs de cada projeto para o trimestre 2026 Q4, com Evoluções vazio, antes de apagar as colunas", () => {
    const copia = sql.indexOf('INSERT INTO "trimestre_projeto"');
    const apaga = sql.indexOf('ALTER TABLE "projeto" DROP COLUMN');
    expect(copia).toBeGreaterThan(-1);
    expect(apaga).toBeGreaterThan(copia);
    expect(sql).toMatch(/SELECT gen_random_uuid\(\), "id", 2026, 'Q4', "notion_page_id", "stakeholders_db_id", "roadmap_db_id", NULL/);
  });

  it("não toca no índice de análise aprovada (SQL manual, desconhecido do Prisma)", () => {
    expect(sql).not.toMatch(/DROP INDEX "analise_uma_aprovada_por_projeto_ciclo"/);
  });
});
