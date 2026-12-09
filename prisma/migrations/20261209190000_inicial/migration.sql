-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "status_ciclo" AS ENUM ('aberto', 'finalizado');

-- CreateEnum
CREATE TYPE "status_analise" AS ENUM ('rascunho', 'aprovada', 'descartada');

-- CreateTable
CREATE TABLE "projeto" (
    "id" UUID NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "analista_responsavel" TEXT NOT NULL,
    "notion_page_id" TEXT NOT NULL,
    "stakeholders_db_id" TEXT NOT NULL,
    "roadmap_db_id" TEXT NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "projeto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ciclo_fup" (
    "id" UUID NOT NULL,
    "data_referencia" DATE NOT NULL,
    "status" "status_ciclo" NOT NULL DEFAULT 'aberto',
    "canva_link" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalizado_em" TIMESTAMPTZ(6),

    CONSTRAINT "ciclo_fup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analise" (
    "id" UUID NOT NULL,
    "projeto_id" UUID NOT NULL,
    "ciclo_fup_id" UUID NOT NULL,
    "periodo_inicio" DATE NOT NULL,
    "periodo_fim" DATE NOT NULL,
    "conteudo" JSONB NOT NULL,
    "versao_formato" INTEGER NOT NULL DEFAULT 1,
    "status" "status_analise" NOT NULL DEFAULT 'rascunho',
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aprovada_em" TIMESTAMPTZ(6),

    CONSTRAINT "analise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "analise_projeto_id_idx" ON "analise"("projeto_id");

-- CreateIndex
CREATE INDEX "analise_ciclo_fup_id_idx" ON "analise"("ciclo_fup_id");

-- AddForeignKey
ALTER TABLE "analise" ADD CONSTRAINT "analise_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projeto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analise" ADD CONSTRAINT "analise_ciclo_fup_id_fkey" FOREIGN KEY ("ciclo_fup_id") REFERENCES "ciclo_fup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Regra (D7): no mesmo Ciclo, cada Projeto tem no máximo uma Análise aprovada.
-- Índice único parcial: o Prisma não gera, por isso o SQL manual (SPEC-003).
CREATE UNIQUE INDEX "analise_uma_aprovada_por_projeto_ciclo" ON "analise"("projeto_id", "ciclo_fup_id") WHERE "status" = 'aprovada';
