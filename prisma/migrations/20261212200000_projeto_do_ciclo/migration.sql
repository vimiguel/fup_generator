-- SPEC-015: Projeto do ciclo (D7). Só cria; não toca no índice analise_uma_aprovada_por_projeto_ciclo.
-- CreateTable
CREATE TABLE "projeto_ciclo" (
    "id" UUID NOT NULL,
    "ciclo_fup_id" UUID NOT NULL,
    "projeto_id" UUID NOT NULL,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projeto_ciclo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "projeto_ciclo_projeto_id_idx" ON "projeto_ciclo"("projeto_id");

-- CreateIndex
CREATE UNIQUE INDEX "projeto_ciclo_ciclo_fup_id_projeto_id_key" ON "projeto_ciclo"("ciclo_fup_id", "projeto_id");

-- AddForeignKey
ALTER TABLE "projeto_ciclo" ADD CONSTRAINT "projeto_ciclo_ciclo_fup_id_fkey" FOREIGN KEY ("ciclo_fup_id") REFERENCES "ciclo_fup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projeto_ciclo" ADD CONSTRAINT "projeto_ciclo_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
