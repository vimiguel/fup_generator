// Critério [auto] da SPEC-037: diferenças calculadas sem LLM (D3).
import { describe, expect, it } from "vitest";
import type { CardDoPeriodo, EntregaDoPacote, EpicoDoPacote, Pacote } from "../notion/pacote";
import { historicoDasEntregas } from "./comunicadas";
import { calcularDiferencas } from "./diferencas";

const card: CardDoPeriodo = { titulo: "Card", semana: "S3", mes: "Dezembro", editado_em: "2026-12-16T14:00:00Z", evolucao: "x", visao_de_futuro: "y" };
const entrega = (nome: string, extra: Partial<EntregaDoPacote> = {}): EntregaDoPacote => ({
  nome,
  epico: null,
  status: "Em andamento",
  prioridade: "Alta",
  prazo: "2026-12-20",
  replanejado_para: null,
  data_de_entrega: null,
  cards: [],
  ...extra,
});
const epico = (nome: string, inicio: string | null, fim: string | null): EpicoDoPacote => ({
  nome,
  prazo_inicio: inicio,
  prazo_fim: fim,
  prioridade: null,
  replanejamento: null,
  data_de_entrega: null,
  no_backlog: false,
});
const pacote = (entregas: EntregaDoPacote[], epicos: EpicoDoPacote[] = [], cards_sem_entrega: CardDoPeriodo[] = []): Pacote => ({
  versao: 2,
  periodo: { inicio: "2026-12-16", fim: "2026-12-20" },
  cabecalho: { key_results: null, foco: null, prioridades: null },
  stakeholders: [],
  epicos,
  entregas,
  cards_sem_entrega,
  vazios: [],
});

describe("diferenças desde a FUP anterior (SPEC-037)", () => {
  it("entrega nova, entrega que saiu e status alterado", () => {
    const d = calcularDiferencas(
      pacote([entrega("Painel", { status: "Em andamento" }), entrega("Antiga")]),
      pacote([entrega("Painel", { status: "Entregue", data_de_entrega: "2026-12-16", cards: [card] }), entrega("Lembrete", { cards: [card] })]),
    );
    expect(d.entregas_novas).toEqual(["Lembrete"]);
    expect(d.entregas_que_sairam).toEqual(["Antiga"]);
    expect(d.mudancas_de_status).toEqual([{ entrega: "Painel", de: "Em andamento", para: "Entregue" }]);
    expect(d.sem_atualizacao_no_notion).toBe(false);
  });

  it("prazo alterado pela primeira vez e replanejou de novo", () => {
    const d = calcularDiferencas(
      pacote([entrega("Visa", { prazo: "2026-12-25" }), entrega("Retentativa", { prazo: "2026-12-10", replanejado_para: "2027-01-22" })]),
      pacote([
        entrega("Visa", { prazo: "2026-12-25", replanejado_para: "2027-01-15", cards: [card] }),
        entrega("Retentativa", { prazo: "2026-12-10", replanejado_para: "2027-02-19", cards: [card] }),
      ]),
    );
    expect(d.mudancas_de_prazo).toEqual([
      { entrega: "Visa", antes: "2026-12-25", agora: "2027-01-15", replanejou_de_novo: false },
      { entrega: "Retentativa", antes: "2027-01-22", agora: "2027-02-19", replanejou_de_novo: true },
    ]);
  });

  it("épico novo, que saiu e com prazo alterado", () => {
    const d = calcularDiferencas(
      pacote([], [epico("Chat", "2026-10-01", "2026-11-30"), epico("Velho", null, null)]),
      pacote([], [epico("Chat", "2026-10-01", "2026-12-31"), epico("Novo", "2026-12-01", "2026-12-31")]),
    );
    expect(d.epicos.novos).toEqual(["Novo"]);
    expect(d.epicos.que_sairam).toEqual(["Velho"]);
    expect(d.epicos.prazo_alterado).toEqual([
      { epico: "Chat", antes: { inicio: "2026-10-01", fim: "2026-11-30" }, agora: { inicio: "2026-10-01", fim: "2026-12-31" } },
    ]);
  });

  it("entrega não entregue sem card; entregue sem card não conta", () => {
    const d = calcularDiferencas(
      pacote([entrega("A"), entrega("B", { status: "Entregue" })]),
      pacote([entrega("A"), entrega("B", { status: "Entregue" })], [], [card]),
    );
    expect(d.entregas_sem_card).toEqual(["A"]);
    expect(d.sem_atualizacao_no_notion).toBe(false); // há card sem entrega no período
  });

  it("sem atualização: nenhum card no período e nada mudou", () => {
    const base = pacote([entrega("A"), entrega("B", { replanejado_para: "2027-01-10" })], [epico("Chat", "2026-10-01", "2026-12-31")]);
    const d = calcularDiferencas(base, base);
    expect(d.sem_atualizacao_no_notion).toBe(true);
    expect(d.entregas_sem_card).toEqual(["A", "B"]);
    expect(d.mudancas_de_prazo).toEqual([]);
  });

  it("mudança de status sem card não é 'sem atualização'", () => {
    const d = calcularDiferencas(pacote([entrega("A")]), pacote([entrega("A", { status: "Parado" })]));
    expect(d.sem_atualizacao_no_notion).toBe(false);
  });

  it("SPEC-044: já comunicada não conta como 'saiu', e card editado nela não é 'sem atualização'", () => {
    const antes = pacote([entrega("Painel", { status: "Entregue" }), entrega("Motor"), entrega("Apagada")]);
    const agora = { ...pacote([entrega("Motor")]), ja_comunicadas: [{ nome: "Painel", cards: 1 }] };
    expect(calcularDiferencas(antes, agora).entregas_que_sairam).toEqual(["Apagada"]);
    const soPainel = pacote([entrega("Painel", { status: "Entregue" }), entrega("Motor")]);
    expect(calcularDiferencas(soPainel, agora).sem_atualizacao_no_notion).toBe(false);
    expect(calcularDiferencas(soPainel, { ...agora, ja_comunicadas: [{ nome: "Painel", cards: 0 }] }).sem_atualizacao_no_notion).toBe(true);
  });

  it("SPEC-045 (RN48): já comunicada e agora com outro status é reaberta, com o status atual", () => {
    const fup = pacote([entrega("Painel", { status: "Entregue" })]);
    const d = calcularDiferencas(fup, pacote([entrega("Painel")]), historicoDasEntregas([fup]));
    expect(d.entregas_reabertas).toEqual([{ entrega: "Painel", status_atual: "Em andamento" }]);
    expect(d.sem_atualizacao_no_notion).toBe(false);
  });

  it("SPEC-045: comunicada na FUP 1, ausente da FUP 2 e reaberta na FUP 3 não é entrega nova", () => {
    const fup1 = pacote([entrega("Painel", { status: "Entregue" }), entrega("Motor")]);
    const fup2 = pacote([entrega("Motor")]);
    const d = calcularDiferencas(fup2, pacote([entrega("Motor"), entrega("Painel", { status: null })]), historicoDasEntregas([fup2, fup1]));
    expect(d.entregas_reabertas).toEqual([{ entrega: "Painel", status_atual: null }]);
    expect(d.entregas_novas).toEqual([]);
    expect(d.sem_atualizacao_no_notion).toBe(false);
  });

  it("SPEC-045: nunca comunicada como Entregue, ou apagada do Notion, não é reaberta", () => {
    const fup = pacote([entrega("Motor"), entrega("Apagada", { status: "Entregue" })]);
    const d = calcularDiferencas(fup, pacote([entrega("Motor", { status: "Parado" })]), historicoDasEntregas([fup]));
    expect(d.entregas_reabertas).toEqual([]);
  });
});
