-- CreateEnum
CREATE TYPE "perfil_usuario" AS ENUM ('dono', 'coordenador');

-- CreateEnum
CREATE TYPE "status_usuario" AS ENUM ('pendente', 'ativo');

-- CreateTable
CREATE TABLE "usuario" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "perfil" "perfil_usuario" NOT NULL DEFAULT 'coordenador',
    "status" "status_usuario" NOT NULL DEFAULT 'pendente',
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");
