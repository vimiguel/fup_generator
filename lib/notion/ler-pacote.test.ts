// Critérios [auto] da SPEC-018, sem internet: respostas do Notion simuladas.
import { describe, expect, it } from "vitest";
import { ErroConexaoNotion, ErroConfiguracaoNotion, type LeitorNotion, type RespostaNotion } from "./api";
import { historicoDasEntregas } from "../comparacao/comunicadas";
import { lerPacote } from "./ler-pacote";
import type { EntregaDoPacote } from "./pacote";

const trimestre = {
  notion_page_id: "pagina",
  stakeholders_db_id: "tab-stake",
  roadmap_db_id: "tab-roadmap",
  evolucoes_db_id: "tab-evol",
};
const periodo = { inicio: "2026-12-07", fim: "2026-12-12" };

const ok = (corpo: Record<string, unknown>): RespostaNotion => ({ status: 200, corpo });
const rt = (t: string) => [{ plain_text: t }];
const bloco = (id: string, type: string, texto = "", has_children = false) => ({
  id,
  type,
  has_children,
  [type]: { rich_text: rt(texto) },
});
const titulo = (t: string) => ({ Name: { type: "title", title: rt(t) } });
const rel = (id?: string) => ({ type: "relation", relation: id ? [{ id }] : [] });
const dt = (start: string | null, end: string | null = null) => ({ type: "date", date: start ? { start, end } : null });

type Cenario = {
  semDirecionadores?: boolean;
  entregaSemPrazo?: boolean;
  cardSemEvolucao?: boolean;
  cards?: { id: string; editado: string; entrega?: string }[];
};

/** Notion simulado com tudo preenchido; cada teste troca só o que precisa. */
function notion(c: Cenario = {}): LeitorNotion {
  const cards = c.cards ?? [{ id: "card-1", editado: "2026-12-10T12:00:00.000Z", entrega: "ent-andamento" }];
  const paginas: Record<string, string> = {
    "st-andamento": "Em andamento",
    "st-entregue": "Entregue",
    "pr-alta": "Alta",
    "ep-1": "Motor de regras",
  };
  return async (caminho, corpo) => {
    if (caminho.startsWith("/blocks/pagina/children"))
      return ok({
        results: c.semDirecionadores
          ? [bloco("h-stake", "heading_1", "Stakeholders")]
          : [bloco("h-dir", "heading_1", "🛣️ Direcionadores"), bloco("tg", "toggle", "Ver mais", true)],
      });
    if (caminho.startsWith("/blocks/tg/children"))
      return ok({
        results: [
          bloco("h-kr", "heading_3", "Key results 2026", true),
          bloco("d1", "divider"),
          bloco("h-foco", "heading_3", "Foco", true),
          bloco("h-pr", "heading_3", "Prioridades", true),
        ],
      });
    if (caminho.startsWith("/blocks/h-kr/children")) return ok({ results: [bloco("p1", "paragraph", "KR 1")] });
    if (caminho.startsWith("/blocks/h-foco/children")) return ok({ results: [bloco("p2", "paragraph", "Foco do trimestre")] });
    if (caminho.startsWith("/blocks/h-pr/children")) return ok({ results: [bloco("p3", "bulleted_list_item", "Motor")] });
    if (caminho.startsWith("/blocks/card-"))
      return ok({
        results: c.cardSemEvolucao ? [] : [
          bloco("e", "paragraph", "Evolução"),
          bloco("e2", "paragraph", "Regras publicadas."),
          bloco("v", "paragraph", "Visão de futuro"),
          bloco("v2", "paragraph", "Ajustar limites."),
        ],
      });
    const tabela = /^\/databases\/(.+)$/.exec(caminho)?.[1];
    if (tabela) return ok({ data_sources: [{ id: `fonte-${tabela}` }] });
    if (caminho === "/data_sources/fonte-tab-evol")
      return ok({ properties: { Entrega: { type: "relation", relation: { data_source_id: "fonte-entregas" } } } });
    if (caminho === "/data_sources/fonte-entregas")
      return ok({ properties: { "Épico": { type: "relation", relation: { data_source_id: "fonte-tab-roadmap" } } } });
    if (caminho === "/data_sources/fonte-tab-stake/query")
      return ok({ results: [{ id: "s1", properties: { ...titulo("CTO"), Text: { type: "rich_text", rich_text: rt("Ana") } } }] });
    if (caminho === "/data_sources/fonte-tab-evol/query") {
      const desde = (corpo?.filter as { last_edited_time: { on_or_after: string } }).last_edited_time.on_or_after;
      return ok({
        results: cards
          .filter((k) => k.editado >= desde)
          .map((k) => ({
            id: k.id,
            last_edited_time: k.editado,
            properties: {
              ...titulo(`Card ${k.id}`),
              Semana: { type: "select", select: { name: "Dezembro S2" } },
              "Mês": { type: "select", select: { name: "Dezembro" } },
              Entrega: rel(k.entrega),
            },
          })),
      });
    }
    if (caminho === "/data_sources/fonte-entregas/query")
      return ok({
        results: [
          {
            id: "ent-andamento",
            properties: {
              ...titulo("Motor em produção"),
              "Épico": rel("ep-1"),
              Status: rel("st-andamento"),
              Prioridade: rel("pr-alta"),
              Prazo: dt(c.entregaSemPrazo ? null : "2026-12-20"),
              "Replanejado para": dt(null),
              "Data de entrega": dt(null),
            },
          },
          {
            id: "ent-parada-sem-card",
            properties: {
              ...titulo("Alertas"),
              "Épico": rel("ep-1"),
              Status: rel("st-andamento"),
              Prioridade: rel("pr-alta"),
              Prazo: dt("2026-12-30"),
              "Replanejado para": dt(null),
              "Data de entrega": dt(null),
            },
          },
          {
            id: "ent-entregue-sem-card",
            properties: {
              ...titulo("Painel antigo"),
              "Épico": rel("ep-1"),
              Status: rel("st-entregue"),
              Prioridade: rel("pr-alta"),
              Prazo: dt("2026-11-01"),
              "Replanejado para": dt(null),
              "Data de entrega": dt("2026-10-30"),
            },
          },
        ],
      });
    if (caminho === "/data_sources/fonte-tab-roadmap/query")
      return ok({
        results: [
          {
            id: "ep-1",
            properties: {
              ...titulo("Motor de regras"),
              Status: rel("st-andamento"),
              Prazo: dt("2026-10-01", "2026-12-20"),
              Prioridade: rel("pr-alta"),
              Replanejamento: dt(null),
              "Data de entrega": dt(null),
            },
          },
        ],
      });
    const pagina = /^\/pages\/(.+)$/.exec(caminho)?.[1];
    if (pagina && paginas[pagina]) return ok({ properties: titulo(paginas[pagina]) });
    return { status: 404, corpo: {} };
  };
}

describe("SPEC-018: pacote do período", () => {
  it("Notion completo: traz cabeçalho, stakeholders, épicos, entregas e cards, sem vazios", async () => {
    const p = await lerPacote(trimestre, periodo, notion());
    expect(p.versao).toBe(3);
    expect(p.epicos[0].no_backlog).toBe(false);
    expect(p.cabecalho).toEqual({ key_results: ["KR 1"], foco: "Foco do trimestre", prioridades: ["Motor"] });
    expect(p.stakeholders).toEqual([{ papel: "CTO", nome: "Ana" }]);
    expect(p.epicos[0]).toMatchObject({ nome: "Motor de regras", prazo_inicio: "2026-10-01", prazo_fim: "2026-12-20" });
    const motor = p.entregas.find((e) => e.nome === "Motor em produção")!;
    expect(motor).toMatchObject({ epico: "Motor de regras", status: "Em andamento", prioridade: "Alta", prazo: "2026-12-20" });
    expect(motor.cards[0]).toMatchObject({ evolucao: "Regras publicadas.", visao_de_futuro: "Ajustar limites." });
    expect(p.vazios).toEqual([]);
  });

  it("card editado antes do período não entra; editado dentro, entra (RN21)", async () => {
    const p = await lerPacote(
      trimestre,
      periodo,
      notion({
        cards: [
          { id: "card-velho", editado: "2026-12-01T12:00:00.000Z", entrega: "ent-andamento" },
          { id: "card-novo", editado: "2026-12-11T12:00:00.000Z", entrega: "ent-andamento" },
        ],
      }),
    );
    const titulos = p.entregas.flatMap((e) => e.cards.map((c) => c.titulo));
    expect(titulos).toEqual(["Card card-novo"]);
  });

  it("entrega não entregue sem card entra; entregue sem card não entra (RN21)", async () => {
    const p = await lerPacote(trimestre, periodo, notion());
    const nomes = p.entregas.map((e) => e.nome);
    expect(nomes).toContain("Alertas");
    expect(p.entregas.find((e) => e.nome === "Alertas")!.cards).toEqual([]);
    expect(nomes).not.toContain("Painel antigo");
  });

  it("épico não traz o status (RN20)", async () => {
    const p = await lerPacote(trimestre, periodo, notion());
    expect(p.epicos[0]).not.toHaveProperty("status");
  });

  it("Direcionadores ausente ou entrega sem prazo: campo vazio e listado em vazios (RN01)", async () => {
    const p = await lerPacote(trimestre, periodo, notion({ semDirecionadores: true, entregaSemPrazo: true }));
    expect(p.cabecalho).toEqual({ key_results: null, foco: null, prioridades: null });
    expect(p.entregas.find((e) => e.nome === "Motor em produção")!.prazo).toBeNull();
    expect(p.vazios).toEqual(
      expect.arrayContaining([
        "Cabeçalho: Key results (seção Direcionadores)",
        "Cabeçalho: Foco (seção Direcionadores)",
        "Cabeçalho: Prioridades (seção Direcionadores)",
        "Entrega Motor em produção: Prazo",
      ]),
    );
  });

  it("Notion fora do ar ou chave ausente: erro, sem pacote parcial", async () => {
    const foraDoAr: LeitorNotion = async () => {
      throw new ErroConexaoNotion("O Notion não respondeu agora.");
    };
    const semChave: LeitorNotion = async () => {
      throw new ErroConfiguracaoNotion("Chave ausente.");
    };
    await expect(lerPacote(trimestre, periodo, foraDoAr)).rejects.toBeInstanceOf(ErroConexaoNotion);
    await expect(lerPacote(trimestre, periodo, semChave)).rejects.toBeInstanceOf(ErroConfiguracaoNotion);
  });

  it("card sem entrega vai para a lista à parte e aparece em vazios", async () => {
    const p = await lerPacote(trimestre, periodo, notion({ cards: [{ id: "card-solto", editado: "2026-12-10T12:00:00.000Z" }] }));
    expect(p.cards_sem_entrega.map((c) => c.titulo)).toEqual(["Card card-solto"]);
    expect(p.vazios).toContain("Card Card card-solto: Entrega");
  });
});

describe("SPEC-044: entregas já comunicadas (RN46, RN47)", () => {
  /** Uma FUP finalizada com estas entregas. */
  const fup = (...entregas: [string, string][]) => ({
    entregas: entregas.map(([nome, status]) => ({ nome, status }) as EntregaDoPacote),
  });
  const cardNovo = { cards: [{ id: "card-1", editado: "2026-12-10T12:00:00.000Z", entrega: "ent-entregue-sem-card" }] };
  const ler = (c: Cenario, ...fups: ReturnType<typeof fup>[]) =>
    lerPacote(trimestre, periodo, notion(c), historicoDasEntregas(fups));
  const nomes = (p: Awaited<ReturnType<typeof ler>>) => p.entregas.map((e) => e.nome);

  it("já comunicada, com card novo: não entra, aparece na lista do que saiu e não gera aviso de campo vazio", async () => {
    const p = await ler({ ...cardNovo, cardSemEvolucao: true }, fup(["Painel antigo", "Entregue"]));
    expect(nomes(p)).not.toContain("Painel antigo");
    expect(p.ja_comunicadas).toEqual([{ nome: "Painel antigo", cards: 1 }]);
    expect(p.vazios).toEqual([]);
  });

  it("comunicada na FUP 1 e ausente da FUP 2: continua fora na FUP 3", async () => {
    const p = await ler(cardNovo, fup(["Alertas", "Em andamento"]), fup(["Painel antigo", "Entregue"]));
    expect(nomes(p)).not.toContain("Painel antigo");
    expect(p.ja_comunicadas).toHaveLength(1);
  });

  it("Em andamento na FUP anterior e agora Entregue sem card: entra (RN47)", async () => {
    const p = await ler({}, fup(["Painel antigo", "Em andamento"]));
    expect(p.entregas.find((e) => e.nome === "Painel antigo")).toMatchObject({ status: "Entregue", cards: [] });
    expect(p.ja_comunicadas).toEqual([]);
  });

  it("Entregue sem card que nunca apareceu: não entra, na primeira FUP nem nas seguintes", async () => {
    for (const p of [await ler({}), await ler({}, fup(["Alertas", "Em andamento"]))]) {
      expect(nomes(p)).not.toContain("Painel antigo");
      expect(p.ja_comunicadas).toEqual([]);
    }
  });

  it("já comunicada que mudou de status: entra", async () => {
    const p = await ler({}, fup(["Alertas", "Entregue"]));
    expect(nomes(p)).toContain("Alertas");
    expect(p.ja_comunicadas).toEqual([]);
  });

  it("vale a última vez em que apareceu: reaberta e concluída de novo entra", async () => {
    const p = await ler({}, fup(["Painel antigo", "Em andamento"]), fup(["Painel antigo", "Entregue"]));
    expect(nomes(p)).toContain("Painel antigo");
  });
});
