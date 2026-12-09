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

  it("recusa mais de 5 entregas", () => {
    const c = exemplo();
    c.entregas = Array(6).fill(c.entregas[0]);
    expect(() => montarTextos(c)).toThrow(/até 5 entregas/);
  });

  it("escolhe o selo pelo valor", () => {
    expect(arquivoDoSelo("Em andamento")).toBe("em-andamento.png");
    expect(arquivoDoSelo("Média")).toBe("media.png");
    expect(arquivoDoSelo("")).toBe("vazio.png");
  });

  it("prioridade e status das 5 linhas vão como selo, linhas vazias com vazio.png", () => {
    const selos = selosNecessarios(exemplo());
    expect(Object.keys(selos)).toHaveLength(10);
    expect(selos.E1_SELO_PRIORIDADE).toBe("alta.png");
    expect(selos.E1_SELO_STATUS).toBe("entregue.png");
    expect(selos.E2_SELO_STATUS).toBe("vazio.png");
    expect(montarTextos(exemplo())).not.toHaveProperty("E1_PRIORIDADE");
  });
});
