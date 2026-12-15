import { describe, expect, it } from "vitest";
import {
  arquivoDoSelo,
  camposDeSelo,
  camposEsperados,
  conteudoVazio,
  montarTextos,
  selosNecessarios,
  validarCampos,
  type ConteudoAnalise,
} from "./campos.ts";

function exemplo(): ConteudoAnalise {
  const c = conteudoVazio();
  c.cabecalho.projeto = "Projeto Fictício";
  c.entregas = [
    { entrega: "Épico A", prioridade: "Alta", status: "Entregue", prazo: "01/01/2027", replanejamento: "", data_entrega: "02/01/2027" },
  ];
  return c;
}

function envioCompleto() {
  const selos = Object.fromEntries(camposDeSelo().map((n) => [n, { type: "image" as const, asset_id: "a1" }]));
  return { ...montarTextos(exemplo()), ...selos };
}

describe("campos do modelo FUP (SPEC-005)", () => {
  // Critério [auto]: campo inexistente ou faltando → erro listando os nomes.
  it("acusa campo inexistente no modelo", () => {
    const dataset = camposEsperados();
    const envio = { ...envioCompleto(), CAMPO_FANTASMA: { type: "text" } };
    expect(() => validarCampos(envio, dataset)).toThrow(/inexistentes no modelo: CAMPO_FANTASMA/);
  });

  it("acusa campo do modelo faltando no envio", () => {
    const dataset = { ...camposEsperados(), RODAPE: { type: "text" as const } };
    expect(() => validarCampos(envioCompleto(), dataset)).toThrow(/faltando no envio: RODAPE/);
  });

  it("acusa tipo diferente do modelo", () => {
    const dataset = { ...camposEsperados(), E1_SELO_STATUS: { type: "text" as const } };
    expect(() => validarCampos(envioCompleto(), dataset)).toThrow(/E1_SELO_STATUS \(modelo: text, envio: image\)/);
  });

  it("aceita quando tudo bate", () => {
    expect(() => validarCampos(envioCompleto(), camposEsperados())).not.toThrow();
  });

  // Critério [auto]: campo vazio → "-".
  it("campo vazio sai como '-'", () => {
    const textos = montarTextos(exemplo());
    expect(textos.FOCO).toEqual({ type: "text", text: "-" });
    expect(textos.E1_REPLANEJAMENTO).toEqual({ type: "text", text: "-" });
    expect(textos.E5_ENTREGA).toEqual({ type: "text", text: "-" });
    expect(textos.PROJETO_NOME).toEqual({ type: "text", text: "Projeto Fictício" });
  });

  it("recusa mais de 10 entregas (RN33)", () => {
    const c = exemplo();
    c.entregas = Array(11).fill(c.entregas[0]);
    expect(() => montarTextos(c)).toThrow(/até 10 entregas; esta análise tem 11/);
  });

  it("escolhe o selo pelo valor", () => {
    expect(arquivoDoSelo("Em andamento")).toBe("em-andamento.png");
    expect(arquivoDoSelo("Média")).toBe("media.png");
    expect(arquivoDoSelo("")).toBe("vazio.png");
  });

  it("prioridade e status das 10 linhas vão como selo, linhas vazias com vazio.png", () => {
    const selos = selosNecessarios(exemplo());
    expect(Object.keys(selos)).toHaveLength(20);
    expect(selos.E1_SELO_PRIORIDADE).toBe("alta.png");
    expect(selos.E1_SELO_STATUS).toBe("entregue.png");
    expect(selos.E2_SELO_STATUS).toBe("vazio.png");
    expect(montarTextos(exemplo())).not.toHaveProperty("E1_PRIORIDADE");
  });
  it("SPEC-030: lista de campos tem as 10 linhas de entregas (texto e selos), sem nomes repetidos", () => {
    const nomes = Object.keys(camposEsperados());
    for (let n = 1; n <= 10; n++) {
      for (const c of ["ENTREGA", "PRAZO", "REPLANEJAMENTO", "DATA_ENTREGA"]) expect(camposEsperados()[`E${n}_${c}`]).toEqual({ type: "text" });
      for (const c of ["PRIORIDADE", "STATUS"]) expect(camposEsperados()[`E${n}_SELO_${c}`]).toEqual({ type: "image" });
    }
    expect(nomes.some((n) => n.startsWith("E11_"))).toBe(false);
    expect(new Set(nomes).size).toBe(nomes.length);
  });
});
