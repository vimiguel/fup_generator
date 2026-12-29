// Critérios [auto] da SPEC-038 sem banco: conferência da resposta do comparador e entrada do agente.
import { describe, expect, it } from "vitest";
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Diferencas } from "../comparacao/diferencas";
import { ErroFormato } from "./cliente";
import { entradaDoComparador, garantirReabertas, validarComparacao, type TextoComparacao } from "./comparador";

const nomes = new Set(["Teleconsulta", "Lembrete"]);
const ok = {
  resumo: "Projeto avançou.",
  avancos: [{ entrega: "Lembrete", texto: "Entrou em andamento." }],
  pontos_de_atencao: [{ tipo: "parou", entrega: "Teleconsulta", texto: "Parada desde 16/12." }],
  novidades: [{ entrega: "", texto: "Escopo novo." }],
};

describe("agente comparador (SPEC-038)", () => {
  it("aceita resposta no formato, com entregas existentes ou vazias", () => {
    expect(validarComparacao(ok, nomes)).toEqual(ok);
  });

  it("recusa entrega que não existe nas duas FUPs (RN01)", () => {
    const r = { ...ok, avancos: [{ entrega: "Inventada", texto: "x" }] };
    expect(() => validarComparacao(r, nomes)).toThrow(ErroFormato);
  });

  it("recusa tipo de ponto de atenção fora da lista e resposta sem as listas", () => {
    expect(() => validarComparacao({ ...ok, pontos_de_atencao: [{ tipo: "outro", entrega: "", texto: "x" }] }, nomes)).toThrow(ErroFormato);
    expect(() => validarComparacao({ resumo: "x" }, nomes)).toThrow(ErroFormato);
  });

  it("entrada leva a data de referência do ciclo, as duas FUPs sem cabeçalho e as diferenças", () => {
    const conteudo = { cabecalho: { projeto: "X" }, roadmap: {}, entregas: [], destaques: [], outras_entregas: [], proximos_passos: [], backlog: [], alertas: [] } as unknown as ConteudoAnaliseV2;
    const diferencas = { sem_atualizacao_no_notion: true } as unknown as Diferencas;
    const e = entradaDoComparador("2026-12-17", { data_referencia: "2026-12-16", conteudo }, conteudo, diferencas);
    expect(Object.keys(e)).toEqual(["data_referencia", "fup_anterior", "atual", "diferencas"]);
    expect(e.data_referencia).toBe("2026-12-17");
    expect(e.fup_anterior.data_referencia).toBe("2026-12-16");
    expect(e.atual).not.toHaveProperty("cabecalho");
    expect(e.diferencas).toBe(diferencas);
  });

  it("SPEC-045: aceita o tipo entrega_reaberta", () => {
    const r = { ...ok, pontos_de_atencao: [{ tipo: "entrega_reaberta", entrega: "Lembrete", texto: "Reaberta." }] };
    expect(validarComparacao(r, nomes)).toEqual(r);
  });

  it("SPEC-045: garante um alerta por entrega reaberta, com o texto padrão só quando o agente não escreveu", () => {
    const ponto = (tipo: string, entrega: string, texto = "t") => ({ tipo, entrega, texto });
    const t = {
      ...ok,
      pontos_de_atencao: [
        ponto("parou", "Lembrete"),
        ponto("entrega_reaberta", "Lembrete", "Do agente."),
        ponto("entrega_reaberta", "Lembrete", "Repetido."),
        ponto("entrega_reaberta", "Outra", "Não foi reaberta."),
        ponto("sem_atualizacao", ""),
      ],
    } as TextoComparacao;
    const r = garantirReabertas(t, [
      { entrega: "Lembrete", status_atual: "Parado" },
      { entrega: "Teleconsulta", status_atual: "Em andamento" },
      { entrega: "Agenda", status_atual: null },
    ]);
    expect(r.pontos_de_atencao).toEqual([
      ponto("sem_atualizacao", ""),
      ponto("entrega_reaberta", "Lembrete", "Do agente."),
      ponto("entrega_reaberta", "Teleconsulta", "Já comunicada como Entregue; status atual: Em andamento."),
      ponto("entrega_reaberta", "Agenda", "Já comunicada como Entregue; status atual: sem status."),
      ponto("parou", "Lembrete"),
    ]);
  });
});
