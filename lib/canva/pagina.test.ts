import { describe, expect, it } from "vitest";
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import { montarTextos } from "./campos";
import type { ElementoPagina } from "./edicao";
import { BLOCOS, topoDaLinha } from "./modelo-v2";
import { ajusteDoQuadro, paraModelo } from "./pagina";

const entrega = (n: number) => ({
  entrega: `Entrega ${n}`,
  prioridade: "Alta",
  status: "Entregue",
  prazo: "01/10/2026",
  replanejamento: "",
  data_entrega: "",
});

function analise(entregas: number): ConteudoAnaliseV2 {
  return {
    cabecalho: { projeto: "P", atualizado_em: "", analista: "", krs: [], foco: "", prioridades: [], stakeholders: [], meses: [] },
    entregas: Array.from({ length: entregas }, (_, i) => entrega(i + 1)),
    destaques: [],
    outras_entregas: [],
    proximos_passos: [],
    backlog: [{ epico: "Épico X", descricao: "Aguardando time" }],
    links: [],
    roadmap: { inicio: "2026-10-01", fim: "2026-12-31", hoje: null, barras: [], sem_prazo: [] },
    alertas: [],
    vazios: [],
  };
}

let seq = 0;
const el = (top: number, type = "text"): ElementoPagina => ({ id: `e${++seq}`, locator_id: `P-e${seq}`, type, top, left: 80, width: 10, height: 10 });

/** Quadro do modelo v2: 10 linhas (selo, texto e separador) e um bloco abaixo. */
function quadro(): ElementoPagina[] {
  const els: ElementoPagina[] = [el(552)];
  for (let n = 1; n <= 10; n++) els.push(el(topoDaLinha(n), "rect"), el(topoDaLinha(n) + 6), el(topoDaLinha(n) + 20, "shape"));
  els.push(el(BLOCOS.destaques.topo, "shape"), el(BLOCOS.inferiores.topo + 30));
  return els;
}

describe("página do projeto (SPEC-031)", () => {
  it("6 entregas: linhas 1 a 6 preenchidas na ordem gravada (RN25) e 7 a 10 marcadas para apagar", () => {
    const c = paraModelo(analise(6));
    const textos = montarTextos(c);
    for (let n = 1; n <= 6; n++) expect(textos[`E${n}_ENTREGA`]).toEqual({ type: "text", text: `Entrega ${n}` });
    const els = quadro();
    const ajuste = ajusteDoQuadro(els, 6);
    expect(ajuste.linhasApagadas).toEqual([7, 8, 9, 10]);
    expect(ajuste.subida).toBe(96);
    const apagados = ajuste.operacoes.filter((o) => o.type === "delete_element");
    expect(apagados).toHaveLength(12); // 4 linhas × (selo, texto, separador)
    const movidos = ajuste.operacoes.filter((o) => o.type === "position_element");
    expect(movidos.map((o) => ("top" in o ? o.top : 0))).toEqual([BLOCOS.destaques.topo - 96, BLOCOS.inferiores.topo + 30 - 96]);
  });

  it("11 entregas: a conversão recusa com a mensagem do limite (RN33)", () => {
    expect(() => paraModelo(analise(11))).toThrow("O quadro do report comporta até 10 entregas; esta análise tem 11.");
  });

  it("10 entregas: nada a apagar nem mover", () => {
    expect(ajusteDoQuadro(quadro(), 10).operacoes).toEqual([]);
  });

  it("formato antigo (sem roadmap): recusa pedindo para gerar de novo", () => {
    const v1 = analise(2) as Partial<ConteudoAnaliseV2>;
    delete v1.roadmap;
    expect(() => paraModelo(v1 as ConteudoAnaliseV2)).toThrow(/formato antigo/);
  });

  it("backlog vai com a descrição", () => {
    expect(paraModelo(analise(1)).backlog).toEqual(["Épico X: Aguardando time"]);
  });
});
