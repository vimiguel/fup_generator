import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Trimestre } from "./generated/prisma/client";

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

/** Dados de um Projeto informados pelo usuário (RN13: os IDs do Notion ficam no Trimestre). */
export type DadosProjeto = {
  nome: string;
  descricao: string;
  analista_responsavel: string;
};

/** Trimestres do mais recente para o mais antigo (SPEC-013). */
const ORDEM_TRIMESTRES = [{ ano: "desc" as const }, { trimestre: "desc" as const }];

/** Lista para a tela de Projetos, ordenada por nome, com os trimestres (SPEC-007, SPEC-013). */
export async function listarProjetos() {
  return db.projeto.findMany({
    select: {
      id: true,
      nome: true,
      descricao: true,
      analista_responsavel: true,
      trimestres: { select: { ano: true, trimestre: true }, orderBy: ORDEM_TRIMESTRES },
    },
    orderBy: [{ nome: "asc" }, { criado_em: "asc" }],
  });
}

/** Projetos para o Novo ciclo (SPEC-015): trimestres (RN19) e a data de referência do ciclo mais recente. */
export async function listarProjetosParaCiclo() {
  const projetos = await db.projeto.findMany({
    select: {
      id: true,
      nome: true,
      descricao: true,
      analista_responsavel: true,
      trimestres: { select: { ano: true, trimestre: true }, orderBy: ORDEM_TRIMESTRES },
      ciclos: {
        select: { ciclo_fup: { select: { data_referencia: true } } },
        orderBy: { ciclo_fup: { data_referencia: "desc" } },
        take: 1,
      },
    },
    orderBy: [{ nome: "asc" }, { criado_em: "asc" }],
  });
  return projetos.map(({ ciclos, ...p }) => ({
    ...p,
    ultimo_ciclo: ciclos[0]?.ciclo_fup.data_referencia.toISOString().slice(0, 10) ?? null,
  }));
}

/** Grava o Ciclo de FUP aberto e os Projetos do ciclo numa só transação (SPEC-015, D7).
 *  `conferir` roda dentro da transação, com os projetos lidos nela; se devolver erro, nada é gravado. */
export async function criarCicloComProjetos<E>(
  dataReferencia: string,
  projetoIds: string[],
  conferir: (projetos: { id: string; nome: string; trimestres: { ano: number; trimestre: Trimestre }[] }[]) => E | null,
): Promise<{ ok: true; id: string } | { ok: false; erro: E }> {
  return db.$transaction(async (tx) => {
    const projetos = await tx.projeto.findMany({
      where: { id: { in: projetoIds } },
      select: { id: true, nome: true, trimestres: { select: { ano: true, trimestre: true } } },
    });
    const erro = conferir(projetos);
    if (erro !== null) return { ok: false, erro } as const;
    const ciclo = await tx.cicloFUP.create({
      data: {
        data_referencia: new Date(`${dataReferencia}T00:00:00Z`),
        projetos: { create: projetoIds.map((projeto_id) => ({ projeto_id })) },
      },
      select: { id: true },
    });
    return { ok: true, id: ciclo.id } as const;
  });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const dataIso = (d: Date) => d.toISOString().slice(0, 10);

/** Ciclos de FUP (SPEC-016): abertos primeiro, depois finalizados; dentro de cada grupo, os mais recentes antes. */
export async function listarCiclos() {
  const ciclos = await db.cicloFUP.findMany({
    select: {
      id: true,
      data_referencia: true,
      status: true,
      criado_em: true,
      projetos: { select: { projeto_id: true } },
      analises: { where: { status: "aprovada" }, select: { projeto_id: true } },
    },
    orderBy: [{ status: "asc" }, { data_referencia: "desc" }, { criado_em: "desc" }],
  });
  return ciclos.map((c) => {
    const doCiclo = new Set(c.projetos.map((p) => p.projeto_id));
    return {
      id: c.id,
      data_referencia: dataIso(c.data_referencia),
      status: c.status,
      projetos: doCiclo.size,
      aprovadas: new Set(c.analises.map((a) => a.projeto_id).filter((id) => doCiclo.has(id))).size,
    };
  });
}

/** Um Ciclo de FUP com os seus projetos, os trimestres e as análises daquele ciclo (SPEC-016, RN12). */
export async function buscarCiclo(id: string) {
  if (!UUID.test(id)) return null;
  const ciclo = await db.cicloFUP.findUnique({
    where: { id },
    select: {
      id: true,
      data_referencia: true,
      status: true,
      finalizado_em: true,
      projetos: {
        select: {
          projeto: {
            select: {
              id: true,
              nome: true,
              analista_responsavel: true,
              trimestres: { select: { ano: true, trimestre: true } },
              analises: { where: { ciclo_fup_id: id }, select: { status: true } },
            },
          },
        },
        orderBy: { projeto: { nome: "asc" } },
      },
    },
  });
  if (!ciclo) return null;
  return {
    id: ciclo.id,
    data_referencia: dataIso(ciclo.data_referencia),
    status: ciclo.status,
    finalizado_em: ciclo.finalizado_em,
    projetos: ciclo.projetos.map((pc) => pc.projeto),
  };
}

/** Fecha o ciclo numa transação; `pode` recebe o ciclo lido dentro dela e decide (D7, RN11). */
export async function finalizarCiclo(
  id: string,
  pode: (ciclo: NonNullable<Awaited<ReturnType<typeof buscarCiclo>>>) => boolean,
): Promise<"fechado" | "recusado" | "nao-encontrado"> {
  if (!UUID.test(id)) return "nao-encontrado";
  return db.$transaction(async (tx) => {
    // Trava a linha do ciclo para dois cliques simultâneos não fecharem duas vezes.
    const travado = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM ciclo_fup WHERE id = ${id}::uuid FOR UPDATE`;
    if (travado.length === 0) return "nao-encontrado" as const;
    const ciclo = await tx.cicloFUP.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        data_referencia: true,
        status: true,
        finalizado_em: true,
        projetos: {
          select: {
            projeto: {
              select: {
                id: true,
                nome: true,
                analista_responsavel: true,
                trimestres: { select: { ano: true, trimestre: true } },
                analises: { where: { ciclo_fup_id: id }, select: { status: true } },
              },
            },
          },
        },
      },
    });
    const lido = { ...ciclo, data_referencia: dataIso(ciclo.data_referencia), projetos: ciclo.projetos.map((pc) => pc.projeto) };
    if (!pode(lido)) return "recusado" as const;
    await tx.cicloFUP.update({ where: { id }, data: { status: "finalizado", finalizado_em: new Date() } });
    return "fechado" as const;
  });
}

/** RN30: ciclo aberto em que o projeto está, se houver (o mais recente). */
export async function buscarCicloAbertoDoProjeto(projetoId: string) {
  if (!UUID.test(projetoId)) return null;
  const pc = await db.projetoCiclo.findFirst({
    where: { projeto_id: projetoId, ciclo_fup: { status: "aberto" } },
    select: { ciclo_fup: { select: { id: true, data_referencia: true } } },
    orderBy: { ciclo_fup: { data_referencia: "desc" } },
  });
  return pc ? { id: pc.ciclo_fup.id, data_referencia: dataIso(pc.ciclo_fup.data_referencia) } : null;
}

export async function criarProjeto(dados: DadosProjeto) {
  return db.projeto.create({ data: dados, select: { id: true } });
}

/** Projeto com os seus trimestres (SPEC-008, SPEC-013); id fora do formato UUID é tratado como não encontrado. */
export async function buscarProjeto(id: string) {
  if (!UUID.test(id)) return null;
  return db.projeto.findUnique({
    where: { id },
    select: {
      id: true,
      nome: true,
      descricao: true,
      analista_responsavel: true,
      trimestres: {
        select: {
          id: true,
          ano: true,
          trimestre: true,
          notion_page_id: true,
          stakeholders_db_id: true,
          roadmap_db_id: true,
          evolucoes_db_id: true,
        },
        orderBy: ORDEM_TRIMESTRES,
      },
    },
  });
}

/** atualizado_em muda sozinho (@updatedAt). */
export async function atualizarProjeto(id: string, dados: DadosProjeto) {
  return db.projeto.update({ where: { id }, data: dados, select: { id: true } });
}

/** Projeto com a quantidade de análises, para a confirmação de exclusão (SPEC-009). */
export async function buscarProjetoParaExcluir(id: string) {
  if (!UUID.test(id)) return null;
  return db.projeto.findUnique({
    where: { id },
    select: { id: true, nome: true, _count: { select: { analises: true } } },
  });
}

/**
 * RN08 (provisória): excluir o Projeto apaga também as suas Análises, numa única operação.
 * A trava do banco (SPEC-003) continua: a aplicação apaga as análises antes do projeto.
 * `antesDeApagarProjeto` existe só para o teste simular uma falha no meio.
 */
export async function excluirProjeto(
  id: string,
  opcoes: { antesDeApagarProjeto?: () => Promise<void> } = {},
): Promise<{ ok: true } | { ok: false; naoEncontrado: true }> {
  if (!UUID.test(id)) return { ok: false, naoEncontrado: true };
  return db.$transaction(async (tx) => {
    const projeto = await tx.projeto.findUnique({ where: { id }, select: { id: true } });
    if (!projeto) return { ok: false, naoEncontrado: true } as const;
    await tx.analise.deleteMany({ where: { projeto_id: id } });
    await opcoes.antesDeApagarProjeto?.();
    await tx.projeto.delete({ where: { id } });
    return { ok: true } as const;
  });
}

/** Dados de um Trimestre do projeto, com os IDs já extraídos dos links (RN13). */
export type DadosTrimestre = {
  ano: number;
  trimestre: Trimestre;
  notion_page_id: string;
  stakeholders_db_id: string;
  roadmap_db_id: string;
  evolucoes_db_id: string;
};

/** Trimestre de um projeto para edição; ids fora do formato UUID são tratados como não encontrados. */
export async function buscarTrimestre(projetoId: string, trimestreId: string) {
  if (!UUID.test(projetoId) || !UUID.test(trimestreId)) return null;
  return db.trimestreProjeto.findFirst({
    where: { id: trimestreId, projeto_id: projetoId },
    select: {
      id: true,
      ano: true,
      trimestre: true,
      notion_page_id: true,
      stakeholders_db_id: true,
      roadmap_db_id: true,
      evolucoes_db_id: true,
      projeto: { select: { id: true, nome: true } },
    },
  });
}

/** Trimestre do mesmo projeto com o mesmo ano + trimestre, se houver (RN15). */
export async function buscarTrimestrePorPeriodo(projetoId: string, ano: number, trimestre: Trimestre) {
  return db.trimestreProjeto.findUnique({
    where: { projeto_id_ano_trimestre: { projeto_id: projetoId, ano, trimestre } },
    select: { id: true },
  });
}

/** Trimestre (de qualquer projeto) que já usa esta página do Notion, se houver (RN15). */
export async function buscarTrimestrePorPaginaNotion(notionPageId: string) {
  return db.trimestreProjeto.findUnique({
    where: { notion_page_id: notionPageId },
    select: { id: true, ano: true, trimestre: true, projeto: { select: { nome: true } } },
  });
}

export async function criarTrimestre(projetoId: string, dados: DadosTrimestre) {
  return db.trimestreProjeto.create({ data: { ...dados, projeto_id: projetoId }, select: { id: true } });
}

/** atualizado_em muda sozinho (@updatedAt). RN18: não depende de ciclo aberto. */
export async function atualizarTrimestre(trimestreId: string, dados: DadosTrimestre) {
  return db.trimestreProjeto.update({ where: { id: trimestreId }, data: dados, select: { id: true } });
}
