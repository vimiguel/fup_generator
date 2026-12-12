// Critérios [auto] da SPEC-014, sem internet: respostas do Notion simuladas.
import { describe, expect, it } from "vitest";
import type { DadosTrimestre } from "../db";
import { ErroConexaoNotion, ErroConfiguracaoNotion, type LeitorNotion, type RespostaNotion } from "./api";
import {
  ERRO_CONEXAO,
  ERRO_CONFIGURACAO,
  ERRO_ENTREGAS_SEM_ACESSO,
  ERRO_PAGINA_NAO_TABELA,
  ERRO_SEM_ACESSO,
  ERRO_TABELA_NAO_PAGINA,
  criarConferenciaTrimestre,
} from "./conferir-trimestre";

const ID = {
  pagina: "432b4fdf253e81589893cf6f7eb9570a",
  stakeholders: "7eab4fdf253e83ef914801c774aa4b93",
  roadmap: "e5fb4fdf253e82458b44819e4cb9f149",
  evolucoes: "432b4fdf253e813ca041f89772a1d224",
};
const hifens = (id: string) => id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");

const dados: DadosTrimestre = {
  ano: 2026,
  trimestre: "Q4",
  notion_page_id: ID.pagina,
  stakeholders_db_id: ID.stakeholders,
  roadmap_db_id: ID.roadmap,
  evolucoes_db_id: ID.evolucoes,
};

const camposEvolucoes = () => ({
  Name: { type: "title" },
  Entrega: { type: "relation", relation: { data_source_id: "fonte-entregas" } },
  Semana: { type: "select" },
  Mês: { type: "select" },
});
const camposEntregas = () => ({
  Name: { type: "title" },
  Status: { type: "relation" },
  Prioridade: { type: "relation" },
  Prazo: { type: "date" },
  "Replanejado para": { type: "date" },
  "Data de entrega": { type: "date" },
});

const ok = (corpo: Record<string, unknown> = {}): RespostaNotion => ({ status: 200, corpo });
const naoEncontrado: RespostaNotion = { status: 404, corpo: { code: "object_not_found" } };

/** Notion simulado com tudo certo; cada teste troca só o que precisa. */
function notion(trocas: Record<string, RespostaNotion> = {}) {
  const respostas: Record<string, RespostaNotion> = {
    [`/pages/${hifens(ID.pagina)}`]: ok({ object: "page" }),
    [`/databases/${hifens(ID.stakeholders)}`]: ok({ data_sources: [{ id: "fonte-stakeholders" }] }),
    [`/databases/${hifens(ID.roadmap)}`]: ok({ data_sources: [{ id: "fonte-roadmap" }] }),
    [`/databases/${hifens(ID.evolucoes)}`]: ok({ data_sources: [{ id: "fonte-evolucoes" }] }),
    "/data_sources/fonte-evolucoes": ok({ properties: camposEvolucoes() }),
    "/data_sources/fonte-entregas": ok({ properties: camposEntregas() }),
    ...trocas,
  };
  const chamadas: string[] = [];
  const ler: LeitorNotion = async (caminho) => {
    chamadas.push(caminho);
    return respostas[caminho] ?? naoEncontrado;
  };
  return { conferir: criarConferenciaTrimestre(ler), chamadas };
}

describe("conferência do Notion ao salvar o trimestre (SPEC-014)", () => {
  it("tudo certo: resultado ok, em 6 chamadas", async () => {
    const { conferir, chamadas } = notion();
    expect(await conferir(dados)).toEqual({ ok: true });
    expect(chamadas).toHaveLength(6);
  });

  it.each([
    ["link_pagina", `/pages/${hifens(ID.pagina)}`],
    ["link_stakeholders", `/databases/${hifens(ID.stakeholders)}`],
    ["link_roadmap", `/databases/${hifens(ID.roadmap)}`],
    ["link_evolucoes", `/databases/${hifens(ID.evolucoes)}`],
  ])("'não encontrado' no %s: erro no campo com a orientação de conectar (RN17)", async (campo, caminho) => {
    const { conferir } = notion({ [caminho]: naoEncontrado });
    expect(await conferir(dados)).toEqual({ ok: false, erros: { [campo]: ERRO_SEM_ACESSO } });
    expect(ERRO_SEM_ACESSO).toContain("Conexão projeto FUP");
  });

  it("link de tabela que aponta para uma página é apontado", async () => {
    const { conferir } = notion({
      [`/databases/${hifens(ID.roadmap)}`]: { status: 400, corpo: { message: "Provided database_id x is a page, not a database." } },
    });
    expect(await conferir(dados)).toEqual({ ok: false, erros: { link_roadmap: ERRO_PAGINA_NAO_TABELA } });
  });

  it("link da página que aponta para uma tabela é apontado", async () => {
    const { conferir } = notion({
      [`/pages/${hifens(ID.pagina)}`]: { status: 400, corpo: { message: "Provided ID x is a database, not a page." } },
    });
    expect(await conferir(dados)).toEqual({ ok: false, erros: { link_pagina: ERRO_TABELA_NAO_PAGINA } });
  });

  it("Evoluções sem 'Semana': o erro cita o campo e a tabela", async () => {
    const semSemana: Record<string, unknown> = camposEvolucoes();
    delete semSemana.Semana;
    const { conferir } = notion({ "/data_sources/fonte-evolucoes": ok({ properties: semSemana }) });
    expect(await conferir(dados)).toEqual({
      ok: false,
      erros: { link_evolucoes: "falta o campo Semana na tabela de Evoluções" },
    });
  });

  it.each(["Data de entrega", "Prioridade"])("Entregas sem '%s': o erro cita o campo e a tabela", async (campo) => {
    const props: Record<string, unknown> = camposEntregas();
    delete props[campo];
    const { conferir } = notion({ "/data_sources/fonte-entregas": ok({ properties: props }) });
    expect(await conferir(dados)).toEqual({
      ok: false,
      erros: { link_evolucoes: `falta o campo ${campo} na tabela de Entregas` },
    });
  });

  it("campo com tipo errado é tratado como faltando, com o tipo esperado", async () => {
    const { conferir } = notion({
      "/data_sources/fonte-entregas": ok({ properties: { ...camposEntregas(), Prazo: { type: "rich_text" } } }),
    });
    expect(await conferir(dados)).toEqual({
      ok: false,
      erros: { link_evolucoes: "falta o campo Prazo na tabela de Entregas (precisa ser do tipo data)" },
    });
  });

  it("campo com espaço sobrando no nome ('Status ') conta como faltando", async () => {
    const { Status, ...resto } = camposEntregas();
    const { conferir } = notion({ "/data_sources/fonte-entregas": ok({ properties: { ...resto, "Status ": Status } }) });
    expect(await conferir(dados)).toEqual({
      ok: false,
      erros: { link_evolucoes: "falta o campo Status na tabela de Entregas" },
    });
  });

  it("tabela de Entregas sem acesso: erro no campo de Evoluções pedindo para conectar a página dela", async () => {
    const { conferir } = notion({ "/data_sources/fonte-entregas": naoEncontrado });
    expect(await conferir(dados)).toEqual({ ok: false, erros: { link_evolucoes: ERRO_ENTREGAS_SEM_ACESSO } });
  });

  it("Notion fora do ar ou lento: aviso geral", async () => {
    const conferir = criarConferenciaTrimestre(async () => {
      throw new ErroConexaoNotion("x");
    });
    expect(await conferir(dados)).toEqual({ ok: false, erros: { geral: ERRO_CONEXAO } });
  });

  it("chave ausente ou recusada: erro de configuração claro", async () => {
    const conferir = criarConferenciaTrimestre(async () => {
      throw new ErroConfiguracaoNotion("x");
    });
    expect(await conferir(dados)).toEqual({ ok: false, erros: { geral: ERRO_CONFIGURACAO } });
  });
});
