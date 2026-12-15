// Critérios [auto] da SPEC-020: dados estruturados da análise, sem LLM.
import { describe, expect, it } from "vitest";
import type { EntregaDoPacote, EpicoDoPacote, Pacote } from "../notion/pacote";
import { montarDadosEstruturados, montarRoadmap, ordenarEntregas } from "./estruturar";

const entrega = (nome: string, status: string | null, prioridade: string | null): EntregaDoPacote => ({
  nome,
  epico: "Motor",
  status,
  prioridade,
  prazo: "2026-11-20",
  replanejado_para: null,
  data_de_entrega: null,
  cards: [],
});
const epico = (nome: string, inicio: string | null, fim: string | null, no_backlog = false): EpicoDoPacote => ({
  nome,
  prazo_inicio: inicio,
  prazo_fim: fim,
  prioridade: "Alta",
  replanejamento: null,
  data_de_entrega: null,
  no_backlog,
});
const pacote = (p: Partial<Pacote> = {}): Pacote => ({
  versao: 2,
  periodo: { inicio: "2026-12-07", fim: "2026-12-12" },
  cabecalho: { key_results: ["KR 1", "KR 2"], foco: "Foco", prioridades: ["P1"] },
  stakeholders: [{ papel: "CTO", nome: "Ana" }],
  epicos: [],
  entregas: [],
  cards_sem_entrega: [],
  vazios: [],
  ...p,
});
const trimestre = {
  ano: 2026,
  trimestre: "Q4",
  notion_page_id: "432b4fdf-253e-8158-9893-cf6f7eb9570a",
  stakeholders_db_id: "s",
  roadmap_db_id: "r",
  evolucoes_db_id: "e",
};
const geradoEm = new Date("2026-12-12T13:00:00Z");

describe("SPEC-020: dados estruturados da análise", () => {
  it("quadro segue a RN25; status fora da lista vai para o fim", () => {
    const ordem = ordenarEntregas([
      entrega("a", "Parado", "Alta"),
      entrega("b", "Desconhecido", "Crítica"),
      entrega("c", "Entregue", "Baixa"),
      entrega("d", "Em andamento", "Baixa"),
      entrega("e", "Em andamento", "Crítica"),
      entrega("f", "Em homologação", "Média"),
      entrega("g", "Entregue", "Crítica"),
    ]).map((e) => e.nome);
    expect(ordem).toEqual(["g", "c", "f", "e", "d", "a", "b"]);
  });

  it("roadmap: em cascata (RN32), barras dentro de outubro a dezembro, posição de hoje", () => {
    const r = montarRoadmap(
      [
        epico("Longo", "2026-09-15", "2027-01-20"),
        epico("Curto", "2026-11-01", "2026-11-15"),
        epico("Médio", "2026-10-01", "2026-11-30"),
      ],
      2026,
      "Q4",
      "2026-12-12",
    );
    // Longo e Médio começam em 01/10 (Longo cortado no trimestre): o mais curto primeiro.
    expect(r.barras.map((b) => b.epico)).toEqual(["Médio", "Longo", "Curto"]);
    for (const b of r.barras) {
      expect(b.inicio >= "2026-10-01" && b.fim <= "2026-12-31").toBe(true);
      expect(b.posicao_inicio).toBeGreaterThanOrEqual(0);
      expect(b.posicao_fim).toBeLessThanOrEqual(1);
    }
    expect(r.barras[1]).toMatchObject({ inicio: "2026-10-01", fim: "2026-12-31", posicao_inicio: 0, posicao_fim: 1 });
    expect(r.hoje).toBeGreaterThan(0.7);
    expect(r.hoje).toBeLessThan(0.8);
  });

  it("épico com Prazo sem fim fica fora das barras e marcado", () => {
    const r = montarRoadmap([epico("Sem fim", "2026-10-05", null), epico("Ok", "2026-10-05", "2026-10-20")], 2026, "Q4", "2026-12-12");
    expect(r.barras.map((b) => b.epico)).toEqual(["Ok"]);
    expect(r.sem_prazo).toEqual(["Sem fim"]);
  });

  it("backlog: só épicos com status Backlog, pelo nome do Notion", () => {
    const { conteudo } = montarDadosEstruturados({
      pacote: pacote({ epicos: [epico("Chat no app", null, null, true), epico("Motor", "2026-10-01", "2026-11-01")] }),
      projeto: { nome: "Antifraude", analista: "Bia" },
      trimestre,
      geradoEm,
    });
    expect(conteudo.backlog).toEqual([{ epico: "Chat no app", descricao: "" }]);
  });

  it("cabeçalho é cópia exata do pacote (RN02)", () => {
    const { versao_formato, conteudo } = montarDadosEstruturados({
      pacote: pacote(),
      projeto: { nome: "Antifraude", analista: "Bia" },
      trimestre,
      geradoEm,
    });
    expect(versao_formato).toBe(2);
    expect(conteudo.cabecalho).toEqual({
      projeto: "Antifraude",
      atualizado_em: "12/12/2026",
      analista: "Bia",
      krs: ["KR 1", "KR 2"],
      foco: "Foco",
      prioridades: ["P1"],
      stakeholders: [{ papel: "CTO", nome: "Ana" }],
      meses: ["Outubro", "Novembro", "Dezembro"],
    });
    expect(conteudo.links[0].url).toBe("https://www.notion.so/432b4fdf253e81589893cf6f7eb9570a");
  });

  it("sem entregas: quadro vazio e marcado", () => {
    const { conteudo } = montarDadosEstruturados({ pacote: pacote(), projeto: { nome: "X", analista: "Y" }, trimestre, geradoEm });
    expect(conteudo.entregas).toEqual([]);
    expect(conteudo.vazios).toContain("Quadro de entregas: nenhuma entrega no trimestre");
  });
  it("RN32: outubro → 09/11 → 30/11 → dezembro", () => {
    const r = montarRoadmap(
      [
        epico("Dezembro", "2026-12-01", "2026-12-20"),
        epico("Novembro 30", "2026-11-30", "2026-12-10"),
        epico("Outubro", "2026-10-05", "2026-11-13"),
        epico("Novembro 09", "2026-11-09", "2026-12-11"),
      ],
      2026,
      "Q4",
      "2026-12-12",
    );
    expect(r.barras.map((b) => b.epico)).toEqual(["Outubro", "Novembro 09", "Novembro 30", "Dezembro"]);
  });

  it("RN32: mesma data de início, o mais curto primeiro", () => {
    const r = montarRoadmap(
      [epico("Longo", "2026-11-01", "2026-12-20"), epico("Curto", "2026-11-01", "2026-11-10")],
      2026,
      "Q4",
      "2026-12-12",
    );
    expect(r.barras.map((b) => b.epico)).toEqual(["Curto", "Longo"]);
  });
});
