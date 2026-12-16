// Critérios [auto] da SPEC-026 que dependem do banco (testar:completo, branch development).
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { buscarCiclo, db } from "../db";
import { ERRO_CICLO_FECHADO, ERRO_SEM_TEXTO, aprovarAnalise, desfazerAprovacao } from "./aprovar";
import { podeFecharCiclo, statusDoProjeto } from "./ciclo";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");
const AGORA = new Date("2026-12-12T15:00:00Z");

async function criarProjeto(nome: string) {
  const { id } = await db.projeto.create({
    data: {
      nome,
      descricao: "Criado pelo teste automático; apagado ao final.",
      analista_responsavel: "Teste",
      trimestres: {
        create: {
          ano: 2026,
          trimestre: "Q4",
          notion_page_id: novoId(),
          stakeholders_db_id: novoId(),
          roadmap_db_id: novoId(),
          evolucoes_db_id: novoId(),
        },
      },
    },
    select: { id: true },
  });
  projetos.push(id);
  return id;
}

async function criarCiclo(projetoIds: string[], status: "aberto" | "finalizado" = "aberto") {
  const { id } = await db.cicloFUP.create({
    data: {
      data_referencia: new Date("2026-12-10T00:00:00Z"),
      status,
      projetos: { create: projetoIds.map((projeto_id) => ({ projeto_id })) },
    },
    select: { id: true },
  });
  ciclos.push(id);
  return id;
}

async function rascunho(cicloId: string, projetoId: string, comTexto = true, status: "rascunho" | "aprovada" = "rascunho") {
  await db.analise.create({
    data: {
      ciclo_fup_id: cicloId,
      projeto_id: projetoId,
      periodo_inicio: new Date("2026-12-07"),
      periodo_fim: new Date("2026-12-12"),
      conteudo: comTexto ? { teste: true } : undefined,
      pacote: { lido_em: "2026-12-12T12:00:00Z" },
      status,
      aprovada_em: status === "aprovada" ? AGORA : null,
    },
  });
}

const analisesDe = (c: string, p: string) => db.analise.findMany({ where: { ciclo_fup_id: c, projeto_id: p } });

describe("aprovar e desfazer a aprovação (SPEC-026)", () => {
  afterAll(async () => {
    await db.analise.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("rascunho gerado e ciclo aberto: fica aprovada com a data, e continua 1 Análise", async () => {
    const p = await criarProjeto("Teste SPEC-026 aprovar");
    const c = await criarCiclo([p]);
    await rascunho(c, p);
    expect(await aprovarAnalise(c, p, AGORA)).toEqual({ ok: true });
    // Segundo clique: nada muda (D7).
    expect((await aprovarAnalise(c, p, AGORA)).ok).toBe(false);
    const as = await analisesDe(c, p);
    expect(as).toHaveLength(1);
    expect(as[0]).toMatchObject({ status: "aprovada", aprovada_em: AGORA });
  });

  it("rascunho sem texto ou ciclo finalizado: nada muda, com aviso", async () => {
    const p = await criarProjeto("Teste SPEC-026 sem texto");
    const c = await criarCiclo([p]);
    await rascunho(c, p, false);
    expect(await aprovarAnalise(c, p, AGORA)).toEqual({ ok: false, erro: ERRO_SEM_TEXTO });
    expect((await analisesDe(c, p))[0].status).toBe("rascunho");

    const p2 = await criarProjeto("Teste SPEC-026 finalizado");
    const c2 = await criarCiclo([p2], "finalizado");
    await rascunho(c2, p2);
    expect(await aprovarAnalise(c2, p2, AGORA)).toEqual({ ok: false, erro: ERRO_CICLO_FECHADO });
    expect((await analisesDe(c2, p2))[0].status).toBe("rascunho");
  });

  it("desfazer com o ciclo aberto volta a rascunho e apaga a data; finalizado não muda (RN11)", async () => {
    const p = await criarProjeto("Teste SPEC-026 desfazer");
    const c = await criarCiclo([p]);
    await rascunho(c, p, true, "aprovada");
    expect(await desfazerAprovacao(c, p)).toEqual({ ok: true });
    expect((await analisesDe(c, p))[0]).toMatchObject({ status: "rascunho", aprovada_em: null });

    const p2 = await criarProjeto("Teste SPEC-026 desfazer finalizado");
    const c2 = await criarCiclo([p2], "finalizado");
    await rascunho(c2, p2, true, "aprovada");
    expect(await desfazerAprovacao(c2, p2)).toEqual({ ok: false, erro: ERRO_CICLO_FECHADO });
    expect((await analisesDe(c2, p2))[0]).toMatchObject({ status: "aprovada", aprovada_em: AGORA });
  });

  it("SPEC-035 (RN35): desfazer a aprovação apaga o link do report na mesma operação", async () => {
    const p = await criarProjeto("Teste SPEC-035 desfazer apaga link");
    const c = await criarCiclo([p]);
    await rascunho(c, p, true, "aprovada");
    await db.cicloFUP.update({ where: { id: c }, data: { canva_link: "https://www.canva.com/design/DATESTE/edit" } });
    expect(await desfazerAprovacao(c, p)).toEqual({ ok: true });
    expect((await db.cicloFUP.findUniqueOrThrow({ where: { id: c } })).canva_link).toBeNull();

    // Sem análise aprovada para desfazer: nada muda, nem o link.
    await db.cicloFUP.update({ where: { id: c }, data: { canva_link: "https://www.canva.com/design/DATESTE/edit" } });
    expect((await desfazerAprovacao(c, p)).ok).toBe(false);
    expect((await db.cicloFUP.findUniqueOrThrow({ where: { id: c } })).canva_link).not.toBeNull();
  });

  it("todos os projetos aprovados: Fechar ciclo fica disponível", async () => {
    const a = await criarProjeto("Teste SPEC-026 fechar A");
    const b = await criarProjeto("Teste SPEC-026 fechar B");
    const c = await criarCiclo([a, b]);
    await rascunho(c, a);
    await rascunho(c, b);
    await aprovarAnalise(c, a, AGORA);
    const ler = async () => {
      const ciclo = (await buscarCiclo(c))!;
      // Com o report gerado (RN34), para isolar a regra das aprovações.
      return podeFecharCiclo({
        status: ciclo.status,
        canva_link: "https://www.canva.com/design/DATESTE/edit",
        projetos: ciclo.projetos.map((p) => ({ status: statusDoProjeto(p.analises) })),
      });
    };
    expect(await ler()).toBe(false);
    await aprovarAnalise(c, b, AGORA);
    expect(await ler()).toBe(true);
  });
});
