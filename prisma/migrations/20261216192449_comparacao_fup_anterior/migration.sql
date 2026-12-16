-- AlterTable
ALTER TABLE "analise" ADD COLUMN     "analise_anterior_id" UUID,
ADD COLUMN     "comparacao" JSONB;

-- AddForeignKey
ALTER TABLE "analise" ADD CONSTRAINT "analise_analise_anterior_id_fkey" FOREIGN KEY ("analise_anterior_id") REFERENCES "analise"("id") ON DELETE SET NULL ON UPDATE CASCADE;
