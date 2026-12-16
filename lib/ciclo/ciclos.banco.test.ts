// Critérios [auto] da SPEC-016 que dependem do banco (testar:completo, branch development).
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { buscarCiclo, db, listarCiclos } from "../db";
import { statusDoProjeto } from "./ciclo";
import { fecharCiclo } from "./fechar";

const projetos: string[] = [];
const ciclos: string[] = [];
const novoId = () => randomBytes(16).toString("hex");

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

const LINK = "https://www.canva.com/design/DATESTE/edit";

// Por padrão com o report gerado (RN34), para isolar as outras regras de fechar.
async function criarCiclo(data: string, projetoIds: string[], status: "aberto" | "finalizado" = "aberto", canva_link: string | null = LINK) {
  const { id } = await db.cicloFUP.create({
    data: {
      data_referencia: new Date(`${data}T00:00:00Z`),
      status,
      canva_link,
      projetos: { create: projetoIds.map((projeto_id) => ({ projeto_id })) },
    },
    select: { id: true },
  });
  ciclos.push(id);
  return id;
}

async function analise(cicloId: string, projetoId: string, status: "rascunho" | "aprovada") {
  await db.analise.create({
    data: {
      ciclo_fup_id: cicloId,
      projeto_id: projetoId,
      periodo_inicio: new Date("2026-10-01"),
      periodo_fim: new Date("2026-12-15"),
      conteudo: { teste: true },
      status,
      aprovada_em: status === "aprovada" ? new Date() : null,
    },
  });
}

describe("ciclos e jornada com dados reais (SPEC-016)", () => {
  afterAll(async () => {
    await db.analise.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.projetoCiclo.deleteMany({ where: { ciclo_fup_id: { in: ciclos } } });
    await db.cicloFUP.deleteMany({ where: { id: { in: ciclos } } });
    await db.projeto.deleteMany({ where: { id: { in: projetos } } });
    await db.$disconnect();
  });

  it("2 projetos e 1 análise aprovada: não fecha; com as 2 aprovadas, fecha e grava a data", async () => {
    const a = await criarProjeto("Teste SPEC-016 A");
    const b = await criarProjeto("Teste SPEC-016 B");
    const c = await criarCiclo("2026-12-15", [a, b]);
    await analise(c, a, "aprovada");
    await analise(c, b, "rascunho");
    expect(await fecharCiclo(c)).toBe("recusado");
    expect((await db.cicloFUP.findUniqueOrThrow({ where: { id: c } })).status).toBe("aberto");

    await db.analise.updateMany({ where: { ciclo_fup_id: c, projeto_id: b }, data: { status: "aprovada", aprovada_em: new Date() } });
    expect(await fecharCiclo(c)).toBe("fechado");
    const fechado = await db.cicloFUP.findUniqueOrThrow({ where: { id: c } });
    expect(fechado.status).toBe("finalizado");
    expect(fechado.finalizado_em).not.toBeNull();
  });

  it("SPEC-035 (RN34): sem o report, recusa e continua aberto; com o report, fecha e mantém o link", async () => {
    const a = await criarProjeto("Teste SPEC-035 sem report");
    const c = await criarCiclo("2026-12-15", [a], "aberto", null);
    await analise(c, a, "aprovada");
    expect(await fecharCiclo(c)).toBe("recusado");
    expect((await db.cicloFUP.findUniqueOrThrow({ where: { id: c } })).status).toBe("aberto");

    const b = await criarProjeto("Teste SPEC-035 com report");
    const c2 = await criarCiclo("2026-12-15", [b]);
    await analise(c2, b, "aprovada");
    expect(await fecharCiclo(c2)).toBe("fechado");
    const fechado = await db.cicloFUP.findUniqueOrThrow({ where: { id: c2 } });
    expect(fechado).toMatchObject({ status: "finalizado", canva_link: LINK });
    expect(fechado.finalizado_em).not.toBeNull();
  });

  it("projeto do ciclo sem análise: não fecha", async () => {
    const a = await criarProjeto("Teste SPEC-016 aprovado");
    const b = await criarProjeto("Teste SPEC-016 sem análise");
    const c = await criarCiclo("2026-12-15", [a, b]);
    await analise(c, a, "aprovada");
    expect(await fecharCiclo(c)).toBe("recusado");
  });

  it("ciclo finalizado: fechar de novo não muda nada (RN11)", async () => {
    const a = await criarProjeto("Teste SPEC-016 finalizado");
    const c = await criarCiclo("2026-12-15", [a]);
    await analise(c, a, "aprovada");
    expect(await fecharCiclo(c)).toBe("fechado");
    const antes = await db.cicloFUP.findUniqueOrThrow({ where: { id: c } });
    expect(await fecharCiclo(c)).toBe("recusado");
    expect(await db.cicloFUP.findUniqueOrThrow({ where: { id: c } })).toEqual(antes);
  });

  it("projeto em dois ciclos: cada ciclo mostra só a sua análise (RN12)", async () => {
    const a = await criarProjeto("Teste SPEC-016 em dois ciclos");
    const c1 = await criarCiclo("2026-11-01", [a]);
    const c2 = await criarCiclo("2026-12-01", [a]);
    await analise(c1, a, "aprovada");
    const lido1 = await buscarCiclo(c1);
    const lido2 = await buscarCiclo(c2);
    expect(statusDoProjeto(lido1!.projetos[0].analises)).toBe("aprovada");
    expect(statusDoProjeto(lido2!.projetos[0].analises)).toBe("nao-gerada");
  });

  it("lista: abertos primeiro, depois finalizados, dos mais recentes aos mais antigos, com N de M aprovadas", async () => {
    const a = await criarProjeto("Teste SPEC-016 lista");
    const abertoAntigo = await criarCiclo("2026-10-10", [a]);
    const abertoNovo = await criarCiclo("2026-12-20", [a]);
    const finalizado = await criarCiclo("2026-12-30", [a], "finalizado");
    await analise(abertoNovo, a, "aprovada");
    const lista = (await listarCiclos()).filter((c) => [abertoAntigo, abertoNovo, finalizado].includes(c.id));
    expect(lista.map((c) => c.id)).toEqual([abertoNovo, abertoAntigo, finalizado]);
    expect(lista[0]).toMatchObject({ projetos: 1, aprovadas: 1, data_referencia: "2026-12-20" });
    expect(lista[1]).toMatchObject({ projetos: 1, aprovadas: 0 });
  });

  it("ciclo inexistente ou id inválido: não encontrado", async () => {
    expect(await buscarCiclo("id-invalido")).toBeNull();
    expect(await fecharCiclo("id-invalido")).toBe("nao-encontrado");
    expect(await fecharCiclo("00000000-0000-4000-8000-000000000000")).toBe("nao-encontrado");
  });
});
