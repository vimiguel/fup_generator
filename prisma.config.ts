import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Local: lê .env.local. Na Vercel/CI as variáveis já vêm do ambiente.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// Migrações usam a conexão direta (exigência do Neon com Prisma).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? "" },
});
