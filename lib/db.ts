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

/** Dados de um Projeto informados pelo usuário (IDs já extraídos dos links – RN04). */
export type DadosProjeto = {
  nome: string;
  descricao: string;
  analista_responsavel: string;
  notion_page_id: string;
  stakeholders_db_id: string;
  roadmap_db_id: string;
};

/** Lista para a tela de Projetos, ordenada por nome (SPEC-007). */
export async function listarProjetos() {
  return db.projeto.findMany({
    select: { id: true, nome: true, analista_responsavel: true, atualizado_em: true },
    orderBy: [{ nome: "asc" }, { criado_em: "asc" }],
  });
}

/** Projeto que já usa esta página do Notion, se houver (RN06). */
export async function buscarProjetoPorPaginaNotion(notionPageId: string) {
  return db.projeto.findUnique({
    where: { notion_page_id: notionPageId },
    select: { id: true, nome: true },
  });
}

export async function criarProjeto(dados: DadosProjeto) {
  return db.projeto.create({ data: dados, select: { id: true } });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Projeto para edição (SPEC-008); id fora do formato UUID é tratado como não encontrado. */
export async function buscarProjeto(id: string) {
  if (!UUID.test(id)) return null;
  return db.projeto.findUnique({
    where: { id },
    select: {
      id: true,
      nome: true,
      descricao: true,
      analista_responsavel: true,
      notion_page_id: true,
      stakeholders_db_id: true,
      roadmap_db_id: true,
    },
  });
}

/** atualizado_em muda sozinho (@updatedAt). */
export async function atualizarProjeto(id: string, dados: DadosProjeto) {
  return db.projeto.update({ where: { id }, data: dados, select: { id: true } });
}
