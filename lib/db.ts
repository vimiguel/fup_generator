import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient, type Trimestre } from "./generated/prisma/client";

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
      canva_link: true,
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
      canva_link: c.canva_link, // SPEC-043: report do ciclo fechado na lista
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
      canva_link: true,
      projetos: {
        select: {
          projeto: {
            select: {
              id: true,
              nome: true,
              analista_responsavel: true,
              trimestres: { select: { ano: true, trimestre: true } },
              analises: { where: { ciclo_fup_id: id }, select: { status: true, conteudo: true, pacote: true, revisao: true, comparacao: true, aprovada_em: true } },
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
    canva_link: ciclo.canva_link,
    projetos: ciclo.projetos.map((pc) => pc.projeto),
  };
}

/**
 * SPEC-034 (RN34): salva o link do report só se o ciclo continua aberto e com todas as análises aprovadas,
 * conferido dentro da transação, com a linha do ciclo travada (um "Desfazer aprovação" no meio impede salvar).
 */
export async function salvarLinkDoReport(cicloId: string, link: string): Promise<boolean> {
  if (!UUID.test(cicloId)) return false;
  return db.$transaction(async (tx) => {
    const travado = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM ciclo_fup WHERE id = ${cicloId}::uuid FOR UPDATE`;
    if (travado.length === 0) return false;
    const ciclo = await tx.cicloFUP.findUniqueOrThrow({
      where: { id: cicloId },
      select: {
        status: true,
        projetos: { select: { projeto: { select: { analises: { where: { ciclo_fup_id: cicloId }, select: { status: true } } } } } },
      },
    });
    const tudoAprovado =
      ciclo.projetos.length > 0 && ciclo.projetos.every((pc) => pc.projeto.analises.some((a) => a.status === "aprovada"));
    if (ciclo.status !== "aberto" || !tudoAprovado) return false;
    await tx.cicloFUP.update({ where: { id: cicloId }, data: { canva_link: link } });
    return true;
  });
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
        canva_link: true,
        projetos: {
          select: {
            projeto: {
              select: {
                id: true,
                nome: true,
                analista_responsavel: true,
                trimestres: { select: { ano: true, trimestre: true } },
                analises: { where: { ciclo_fup_id: id }, select: { status: true, conteudo: true, pacote: true, revisao: true, comparacao: true, aprovada_em: true } },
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

/** SPEC-019: o que a leitura do Notion precisa saber sobre o projeto no ciclo. */
export async function buscarProjetoNoCiclo(cicloId: string, projetoId: string) {
  if (!UUID.test(cicloId) || !UUID.test(projetoId)) return null;
  const ciclo = await db.cicloFUP.findUnique({
    where: { id: cicloId },
    select: { status: true, data_referencia: true, projetos: { where: { projeto_id: projetoId }, select: { id: true } } },
  });
  if (!ciclo) return null;
  const projeto = await db.projeto.findUnique({
    where: { id: projetoId },
    select: {
      trimestres: {
        select: {
          ano: true,
          trimestre: true,
          notion_page_id: true,
          stakeholders_db_id: true,
          roadmap_db_id: true,
          evolucoes_db_id: true,
        },
      },
      analises: { where: { status: "aprovada" }, select: { ciclo_fup_id: true, aprovada_em: true } },
    },
  });
  if (!projeto) return null;
  const aprovadas = projeto.analises.map((a) => a.aprovada_em).filter((d): d is Date => d !== null);
  return {
    ciclo: { status: ciclo.status, data_referencia: dataIso(ciclo.data_referencia), temProjeto: ciclo.projetos.length > 0 },
    trimestres: projeto.trimestres,
    aprovadaNoCiclo: projeto.analises.some((a) => a.ciclo_fup_id === cicloId),
    ultimaAprovadaEm: aprovadas.length ? new Date(Math.max(...aprovadas.map((d) => d.getTime()))) : null,
  };
}

/** SPEC-019, RN29: guarda o pacote no rascunho do projeto no ciclo (cria ou substitui), numa transação.
 *  Dentro dela, confere de novo: ciclo aberto e nenhuma análise aprovada do projeto no ciclo. */
export async function gravarPacote(
  cicloId: string,
  projetoId: string,
  periodo: { inicio: string; fim: string },
  pacote: object,
): Promise<"gravado" | "ciclo-finalizado" | "ja-aprovada"> {
  return db.$transaction(async (tx) => {
    // Trava o ciclo: duas leituras ao mesmo tempo terminam com 1 Análise (a última).
    const [c] = await tx.$queryRaw<{ status: string }[]>`SELECT status::text FROM ciclo_fup WHERE id = ${cicloId}::uuid FOR UPDATE`;
    if (!c || c.status !== "aberto") return "ciclo-finalizado" as const;
    const analises = await tx.analise.findMany({
      where: { ciclo_fup_id: cicloId, projeto_id: projetoId },
      select: { id: true, status: true },
      orderBy: { criado_em: "asc" },
    });
    if (analises.some((a) => a.status === "aprovada")) return "ja-aprovada" as const;
    const dados = {
      periodo_inicio: new Date(`${periodo.inicio}T00:00:00Z`),
      periodo_fim: new Date(`${periodo.fim}T00:00:00Z`),
      pacote,
      // O texto gerado a partir do pacote anterior deixa de valer (RN29), e a comparação também (RN39).
      conteudo: Prisma.DbNull,
      revisao: Prisma.DbNull,
      comparacao: Prisma.DbNull,
      analise_anterior_id: null,
    };
    const rascunho = analises.find((a) => a.status === "rascunho");
    if (rascunho) await tx.analise.update({ where: { id: rascunho.id }, data: dados });
    else await tx.analise.create({ data: { ...dados, projeto_id: projetoId, ciclo_fup_id: cicloId, status: "rascunho" } });
    return "gravado" as const;
  });
}

/** RN37, RN38: Análises aprovadas do projeto em Ciclos finalizados do trimestre, até a data do ciclo atual. */
function fupsDoTrimestre(
  projetoId: string,
  cicloAtual: { id: string; data_referencia: string },
  trimestre: { inicio: string; fim: string },
) {
  const limite = cicloAtual.data_referencia < trimestre.fim ? cicloAtual.data_referencia : trimestre.fim;
  return {
    where: {
      projeto_id: projetoId,
      status: "aprovada",
      ciclo_fup_id: { not: cicloAtual.id },
      ciclo_fup: {
        status: "finalizado",
        data_referencia: { gte: new Date(`${trimestre.inicio}T00:00:00Z`), lte: new Date(`${limite}T00:00:00Z`) },
      },
    },
    orderBy: [{ ciclo_fup: { data_referencia: "desc" } }, { aprovada_em: "desc" }],
  } satisfies Prisma.AnaliseFindManyArgs;
}

/** SPEC-044, RN46: pacotes das FUPs finalizadas do projeto no trimestre, da mais recente para a mais antiga. */
export async function buscarPacotesDasFups(
  projetoId: string,
  cicloAtual: { id: string; data_referencia: string },
  trimestre: { inicio: string; fim: string },
) {
  if (!UUID.test(projetoId) || !UUID.test(cicloAtual.id)) return [];
  const lista = await db.analise.findMany({ ...fupsDoTrimestre(projetoId, cicloAtual, trimestre), select: { pacote: true } });
  return lista.map((a) => a.pacote).filter((p) => p !== null);
}

/** SPEC-037, RN37, RN38: FUP anterior do projeto = Análise aprovada no Ciclo finalizado mais recente
 *  (pela data de referência) em que ele teve Análise aprovada, dentro do mesmo Trimestre do ciclo atual.
 *  Ciclos abertos não contam. `trimestre` = primeiro e último dia do trimestre do ciclo atual (RN19). */
export async function buscarFupAnterior(
  projetoId: string,
  cicloAtual: { id: string; data_referencia: string },
  trimestre: { inicio: string; fim: string },
) {
  if (!UUID.test(projetoId) || !UUID.test(cicloAtual.id)) return null;
  const a = await db.analise.findFirst({
    ...fupsDoTrimestre(projetoId, cicloAtual, trimestre),
    select: { id: true, ciclo_fup_id: true, aprovada_em: true, pacote: true, conteudo: true, ciclo_fup: { select: { data_referencia: true } } },
  });
  if (!a || !a.aprovada_em) return null;
  return {
    id: a.id,
    ciclo_fup_id: a.ciclo_fup_id,
    data_referencia: dataIso(a.ciclo_fup.data_referencia),
    aprovada_em: a.aprovada_em,
    pacote: a.pacote,
    conteudo: a.conteudo,
  };
}

/** SPEC-023: o que a geração precisa do projeto no ciclo (rascunho com o pacote, trimestres, nome e analista). */
export async function buscarParaGerar(cicloId: string, projetoId: string) {
  if (!UUID.test(cicloId) || !UUID.test(projetoId)) return null;
  const ciclo = await db.cicloFUP.findUnique({
    where: { id: cicloId },
    select: { status: true, data_referencia: true, projetos: { where: { projeto_id: projetoId }, select: { id: true } } },
  });
  if (!ciclo) return null;
  const projeto = await db.projeto.findUnique({
    where: { id: projetoId },
    select: {
      nome: true,
      analista_responsavel: true,
      trimestres: {
        select: { ano: true, trimestre: true, notion_page_id: true, stakeholders_db_id: true, roadmap_db_id: true, evolucoes_db_id: true },
      },
      analises: { where: { ciclo_fup_id: cicloId }, select: { status: true, pacote: true } },
    },
  });
  if (!projeto) return null;
  return {
    ciclo: { status: ciclo.status, data_referencia: dataIso(ciclo.data_referencia), temProjeto: ciclo.projetos.length > 0 },
    projeto: { nome: projeto.nome, analista: projeto.analista_responsavel },
    trimestres: projeto.trimestres,
    aprovadaNoCiclo: projeto.analises.some((a) => a.status === "aprovada"),
    pacote: projeto.analises.find((a) => a.status === "rascunho")?.pacote ?? null,
  };
}

/** SPEC-023, RN29, RN01: grava conteúdo e revisão no rascunho, numa transação, só se o ciclo segue aberto,
 *  a análise não foi aprovada e o pacote é o mesmo usado na geração (lido_em). Nunca grava texto parcial. */
export async function gravarAnaliseGerada(
  cicloId: string,
  projetoId: string,
  lidoEm: string,
  conteudo: object,
  revisao: object,
  versaoFormato: number,
  /** SPEC-037: comparação com a FUP anterior (RN37) e a análise usada; vazio na primeira FUP. */
  comparacao: { valor: object; analiseAnteriorId: string | null },
): Promise<"gravado" | "ciclo-finalizado" | "ja-aprovada" | "pacote-mudou"> {
  return db.$transaction(async (tx) => {
    const [c] = await tx.$queryRaw<{ status: string }[]>`SELECT status::text FROM ciclo_fup WHERE id = ${cicloId}::uuid FOR UPDATE`;
    if (!c || c.status !== "aberto") return "ciclo-finalizado" as const;
    const analises = await tx.analise.findMany({
      where: { ciclo_fup_id: cicloId, projeto_id: projetoId },
      select: { id: true, status: true, pacote: true },
    });
    if (analises.some((a) => a.status === "aprovada")) return "ja-aprovada" as const;
    const rascunho = analises.find((a) => a.status === "rascunho");
    if (!rascunho || (rascunho.pacote as { lido_em?: string } | null)?.lido_em !== lidoEm) return "pacote-mudou" as const;
    await tx.analise.update({
      where: { id: rascunho.id },
      data: {
        conteudo,
        revisao,
        versao_formato: versaoFormato,
        comparacao: comparacao.valor,
        analise_anterior_id: comparacao.analiseAnteriorId,
      },
    });
    return "gravado" as const;
  });
}

/** SPEC-026, D7, RN03: aprova o rascunho com texto do projeto no ciclo aberto, numa transação que trava o ciclo
 *  (dois cliques seguidos não geram duas aprovadas; o índice do banco também garante). */
export async function aprovarAnaliseNoCiclo(
  cicloId: string,
  projetoId: string,
  agora: Date,
): Promise<"aprovada" | "ciclo-fechado" | "ja-aprovada" | "sem-texto"> {
  return db.$transaction(async (tx) => {
    const [c] = await tx.$queryRaw<{ status: string }[]>`SELECT status::text FROM ciclo_fup WHERE id = ${cicloId}::uuid FOR UPDATE`;
    if (!c || c.status !== "aberto") return "ciclo-fechado" as const;
    const analises = await tx.analise.findMany({
      where: { ciclo_fup_id: cicloId, projeto_id: projetoId },
      select: { id: true, status: true, conteudo: true },
    });
    if (analises.some((a) => a.status === "aprovada")) return "ja-aprovada" as const;
    const rascunho = analises.find((a) => a.status === "rascunho" && a.conteudo !== null);
    if (!rascunho) return "sem-texto" as const;
    await tx.analise.update({ where: { id: rascunho.id }, data: { status: "aprovada", aprovada_em: agora } });
    return "aprovada" as const;
  });
}

/** SPEC-026, RN11: desfaz a aprovação só com o ciclo aberto; volta a rascunho e apaga a data. */
export async function desfazerAprovacaoNoCiclo(
  cicloId: string,
  projetoId: string,
): Promise<"desfeita" | "ciclo-fechado" | "nao-aprovada"> {
  return db.$transaction(async (tx) => {
    const [c] = await tx.$queryRaw<{ status: string }[]>`SELECT status::text FROM ciclo_fup WHERE id = ${cicloId}::uuid FOR UPDATE`;
    if (!c || c.status !== "aberto") return "ciclo-fechado" as const;
    const r = await tx.analise.updateMany({
      where: { ciclo_fup_id: cicloId, projeto_id: projetoId, status: "aprovada" },
      data: { status: "rascunho", aprovada_em: null },
    });
    if (r.count === 0) return "nao-aprovada" as const;
    // RN35 (SPEC-035): o report deixa de valer; o link é apagado na mesma transação. O design fica no Canva.
    await tx.cicloFUP.update({ where: { id: cicloId }, data: { canva_link: null } });
    return "desfeita" as const;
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

/** Conexão do Canva (D14, SPEC-028): no máximo uma linha. Tokens já chegam cifrados. */
export type TokensGuardados = { token_acesso: string; token_renovacao: string; expira_em: Date };

export async function lerConexaoCanva() {
  return db.conexaoCanva.findFirst({
    select: { id: true, token_acesso: true, token_renovacao: true, expira_em: true },
    orderBy: { atualizado_em: "desc" },
  });
}

export async function existeConexaoCanva(): Promise<boolean> {
  return (await db.conexaoCanva.count()) > 0;
}

/** Nova conexão (login): substitui a anterior numa transação, mantendo no máximo uma linha. */
export async function gravarConexaoCanva(tokens: TokensGuardados): Promise<void> {
  await db.$transaction([db.conexaoCanva.deleteMany(), db.conexaoCanva.create({ data: tokens })]);
}

/** Renovação: o token novo sempre substitui o anterior (D14). */
export async function atualizarTokensCanva(id: string, tokens: TokensGuardados): Promise<void> {
  await db.conexaoCanva.update({ where: { id }, data: tokens });
}

/** Conexão caída (renovação recusada ou chave trocada): apagar faz a tela voltar a "Conectar Canva". */
export async function apagarConexaoCanva(): Promise<void> {
  await db.conexaoCanva.deleteMany();
}

/** SPEC-029: selos já enviados à conta do Canva conectada (arquivo → asset_id). Sem conexão: vazio. */
export async function lerSelosCanva(): Promise<Record<string, string>> {
  const c = await db.conexaoCanva.findFirst({ select: { selos: true }, orderBy: { atualizado_em: "desc" } });
  return (c?.selos as Record<string, string> | null) ?? {};
}

/** SPEC-029: grava os selos na conexão atual (no máximo uma, D14). */
export async function gravarSelosCanva(selos: Record<string, string>): Promise<void> {
  await db.conexaoCanva.updateMany({ data: { selos } });
}


/** Usuário (D16, SPEC-041). O e-mail já chega normalizado (RN42). */
export async function buscarUsuarioPorEmail(email: string) {
  return db.usuario.findUnique({ where: { email }, select: { id: true, email: true, senha_hash: true, perfil: true, status: true } });
}

export async function buscarUsuarioPorId(id: string) {
  if (!UUID.test(id)) return null;
  return db.usuario.findUnique({ where: { id }, select: { id: true, email: true, senha_hash: true, perfil: true, status: true } });
}

/** RN45: pendente vira ativo no primeiro login; quem já é ativo não muda. */
export async function ativarUsuario(id: string): Promise<void> {
  await db.usuario.updateMany({ where: { id, status: "pendente" }, data: { status: "ativo" } });
}

/** Lista da página de acessos (SPEC-042): dono primeiro, depois por data de criação. Nunca devolve o hash. */
export async function listarUsuarios() {
  return db.usuario.findMany({
    select: { id: true, email: true, perfil: true, status: true, criado_em: true },
    orderBy: [{ perfil: "asc" }, { criado_em: "asc" }],
  });
}

/** RN45: nasce coordenador e pendente. O e-mail é único no banco (aguenta clique duplo). */
export async function criarUsuario(email: string, senhaHash: string) {
  return db.usuario.create({ data: { email, senha_hash: senhaHash, perfil: "coordenador", status: "pendente" }, select: { id: true } });
}

/** RN44: troca só o hash; status, perfil e dados não mudam. Devolve se o e-mail existia. */
export async function trocarSenhaDoUsuario(email: string, senhaHash: string): Promise<boolean> {
  const { count } = await db.usuario.updateMany({ where: { email }, data: { senha_hash: senhaHash } });
  return count > 0;
}

/** Erro de e-mail repetido (índice único). */
export function eEmailRepetido(erro: unknown): boolean {
  return erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002";
}
