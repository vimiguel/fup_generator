-- SPEC-013 (D12, RN13 a RN16): os IDs do Notion saem do Projeto e vão para o Trimestre do projeto.
-- Ordem importa: cria a tabela, copia os IDs de cada projeto para o trimestre 2026 Q4 e só depois
-- apaga as colunas antigas. O índice "analise_uma_aprovada_por_projeto_ciclo" não é tocado.

-- CreateEnum
CREATE TYPE "trimestre" AS ENUM ('Q1', 'Q2', 'Q3', 'Q4');

-- CreateTable
CREATE TABLE "trimestre_projeto" (
    "id" UUID NOT NULL,
    "projeto_id" UUID NOT NULL,
    "ano" INTEGER NOT NULL,
    "trimestre" "trimestre" NOT NULL,
    "notion_page_id" TEXT NOT NULL,
    "stakeholders_db_id" TEXT NOT NULL,
    "roadmap_db_id" TEXT NOT NULL,
    "evolucoes_db_id" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "trimestre_projeto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex (RN15)
CREATE UNIQUE INDEX "trimestre_projeto_notion_page_id_key" ON "trimestre_projeto"("notion_page_id");

-- CreateIndex (RN15)
CREATE UNIQUE INDEX "trimestre_projeto_projeto_id_ano_trimestre_key" ON "trimestre_projeto"("projeto_id", "ano", "trimestre");

-- AddForeignKey (RN08: excluir o projeto exclui os seus trimestres)
ALTER TABLE "trimestre_projeto" ADD CONSTRAINT "trimestre_projeto_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Dados (decisão do PMO na SPEC-013): cada projeto já cadastrado vira o trimestre 2026 Q4,
-- com os 3 IDs atuais e Evoluções pendente.
INSERT INTO "trimestre_projeto" ("id", "projeto_id", "ano", "trimestre", "notion_page_id", "stakeholders_db_id", "roadmap_db_id", "evolucoes_db_id", "criado_em", "atualizado_em")
SELECT gen_random_uuid(), "id", 2026, 'Q4', "notion_page_id", "stakeholders_db_id", "roadmap_db_id", NULL, "criado_em", CURRENT_TIMESTAMP
FROM "projeto";

-- DropIndex
DROP INDEX "projeto_notion_page_id_key";

-- AlterTable
ALTER TABLE "projeto" DROP COLUMN "notion_page_id",
DROP COLUMN "roadmap_db_id",
DROP COLUMN "stakeholders_db_id";
