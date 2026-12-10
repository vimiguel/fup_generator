import { describe, expect, it } from "vitest";
import { aprovar, concluirGeracao, desfazerAprovacao, fecharCiclo, podeFecharCiclo, refazer, type CicloNaTela } from "./ciclo";
import { conteudoDeExemplo } from "./exemplo";

// Critérios [auto] da SPEC-012.
function ciclo(status: CicloNaTela["status"], ...statusAnalises: ("rascunho" | "aprovada")[]): CicloNaTela {
  return {
    id: "c1",
    dataReferencia: "15/12/2026",
    status,
    analises: statusAnalises.map((s, i) => ({
      projetoId: `p${i}`,
      projeto: `Projeto ${i}`,
      analista: "Analista",
      status: s,
      conteudo: conteudoDeExemplo(i),
    })),
  };
}

describe("fechar ciclo (D7)", () => {
  it("não permite fechar com análise ainda para revisar", () => {
    const c = ciclo("aberto", "aprovada", "rascunho");
    expect(podeFecharCiclo(c)).toBe(false);
    expect(() => fecharCiclo(c)).toThrow();
  });

  it("permite fechar com todas aprovadas", () => {
    const c = ciclo("aberto", "aprovada", "aprovada");
    expect(podeFecharCiclo(c)).toBe(true);
    expect(fecharCiclo(c).status).toBe("finalizado");
  });

  it("não permite fechar ciclo sem projetos nem ciclo já finalizado", () => {
    expect(podeFecharCiclo(ciclo("aberto"))).toBe(false);
    expect(podeFecharCiclo(ciclo("finalizado", "aprovada"))).toBe(false);
  });

  it("aprovar a última análise libera o fechamento", () => {
    const c = aprovar(ciclo("aberto", "aprovada", "rascunho"), "p1");
    expect(podeFecharCiclo(c)).toBe(true);
  });
});

describe("desfazer aprovação (RN11)", () => {
  it("com o ciclo aberto, a análise volta para Para revisar", () => {
    const c = desfazerAprovacao(ciclo("aberto", "aprovada", "aprovada"), "p0");
    expect(c.analises[0].status).toBe("rascunho");
    expect(podeFecharCiclo(c)).toBe(false);
  });

  it("com o ciclo finalizado, não é possível", () => {
    expect(() => desfazerAprovacao(ciclo("finalizado", "aprovada"), "p0")).toThrow();
  });
});

describe("refazer", () => {
  it("fica Gerando… e depois volta a Para revisar, sem afetar os outros", () => {
    const gerando = refazer(ciclo("aberto", "rascunho", "aprovada"), "p0");
    expect(gerando.analises.map((a) => a.status)).toEqual(["gerando", "aprovada"]);
    expect(concluirGeracao(gerando, ["p0"]).analises.map((a) => a.status)).toEqual(["rascunho", "aprovada"]);
  });
});
