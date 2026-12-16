import { describe, expect, it } from "vitest";
import { conferirLimites, descreverExcesso, LIMITES } from "./limites";

const vazio = { destaques: [], outras_entregas: [], proximos_passos: [], backlog: [] };

describe("limites do redator no modelo v2 (SPEC-033, RN36)", () => {
  it("destaque com descrição acima do limite: aponta campo, item e tamanho", () => {
    const longa = "x".repeat(LIMITES.destaques.descricao + 20);
    const excessos = conferirLimites({ ...vazio, destaques: [{ titulo: "Ok", descricao: "curta" }, { titulo: "Ok", descricao: longa }] });
    expect(excessos).toEqual([{ bloco: "destaques", item: 1, campo: "descricao", tamanho: 160, limite: 140 }]);
    expect(descreverExcesso(excessos[0])).toBe("Destaque 2, descrição: 160 de 140 caracteres");
  });

  it("bloco com itens demais é apontado", () => {
    const passos = Array.from({ length: 5 }, () => ({ titulo: "P", descricao: "D" }));
    const [e] = conferirLimites({ ...vazio, proximos_passos: passos });
    expect(descreverExcesso(e)).toBe("Próximo passo: 5 itens, máximo 4");
  });

  it("texto dentro do limite: nada a apontar", () => {
    expect(conferirLimites({ ...vazio, outras_entregas: [{ texto: "Liberada no prazo." }], backlog: [{ epico: "Chat", descricao: "Aguarda time" }] })).toEqual([]);
  });
});
