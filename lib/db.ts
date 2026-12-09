import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

// Módulo único de acesso ao banco (SPEC-003). Nenhuma consulta fora daqui.

function criarCliente(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL não definida. Configure em .env.local (modelo em .env.example) ou nas variáveis do ambiente.",
    );
  }
  // Conexão "pooled" para a aplicação (exigência do Neon com Prisma).
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

const global = globalThis as unknown as { prisma?: PrismaClient };

export const db = global.prisma ?? criarCliente();

if (process.env.NODE_ENV !== "production") global.prisma = db;

export async function contarProjetos(): Promise<number> {
  return db.projeto.count();
}
