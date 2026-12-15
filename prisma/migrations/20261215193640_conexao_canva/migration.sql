-- CreateTable
CREATE TABLE "conexao_canva" (
    "id" UUID NOT NULL,
    "token_acesso" TEXT NOT NULL,
    "token_renovacao" TEXT NOT NULL,
    "expira_em" TIMESTAMPTZ(6) NOT NULL,
    "selos" JSONB,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "conexao_canva_pkey" PRIMARY KEY ("id")
);
