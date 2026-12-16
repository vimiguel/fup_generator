// Regras do ciclo com dados reais (SPEC-016), sem banco.
import { describe, expect, it } from "vitest";
import { motivoParaNaoFechar, podeFecharCiclo, statusDoProjeto, trimestreUsado, type StatusProjetoNoCiclo } from "./ciclo";

// Com o report gerado (RN34), para isolar a regra das aprovações.
const ciclo = (status: "aberto" | "finalizado", ...projetos: StatusProjetoNoCiclo[]) => ({
  status,
  projetos: projetos.map((s) => ({ status: s })),
  canva_link: "https://www.canva.com/design/DATESTE/edit" as string | null,
});

describe("status do projeto no ciclo (SPEC-016)", () => {
  it("sem análise: não gerada; rascunho: para revisar; aprovada vale primeiro; descartada não conta", () => {
    expect(statusDoProjeto([])).toBe("nao-gerada");
    expect(statusDoProjeto([{ status: "descartada" }])).toBe("nao-gerada");
    expect(statusDoProjeto([{ status: "rascunho" }])).toBe("revisar");
    expect(statusDoProjeto([{ status: "rascunho" }, { status: "aprovada" }])).toBe("aprovada");
  });
});

describe("fechar ciclo (D7, RN11)", () => {
  it("2 projetos e 1 aprovada: não fecha; as 2 aprovadas: fecha", () => {
    expect(podeFecharCiclo(ciclo("aberto", "aprovada", "revisar"))).toBe(false);
    expect(podeFecharCiclo(ciclo("aberto", "aprovada", "aprovada"))).toBe(true);
  });

  it("projeto sem análise impede fechar", () => {
    expect(podeFecharCiclo(ciclo("aberto", "aprovada", "nao-gerada"))).toBe(false);
  });

  it("ciclo finalizado não fecha de novo; ciclo sem projetos não fecha", () => {
    expect(podeFecharCiclo(ciclo("finalizado", "aprovada"))).toBe(false);
    expect(podeFecharCiclo(ciclo("aberto"))).toBe(false);
  });
});

describe("fechar ciclo só com o report gerado (SPEC-035, RN34)", () => {
  it("tudo aprovado sem link: não fecha, com o motivo; com o link: fecha", () => {
    const semReport = { ...ciclo("aberto", "aprovada", "aprovada"), canva_link: null };
    expect(podeFecharCiclo(semReport)).toBe(false);
    expect(motivoParaNaoFechar(semReport)).toBe("Gere o report do ciclo antes de fechar.");
    expect(motivoParaNaoFechar(ciclo("aberto", "aprovada", "aprovada"))).toBeNull();
  });
});

describe("trimestre usado pelo projeto no ciclo (RN19)", () => {
  it("mostra o trimestre da data ou indica que ele sumiu", () => {
    expect(trimestreUsado([{ ano: 2026, trimestre: "Q4" }], "2026-12-15")).toBe("2026 Q4");
    expect(trimestreUsado([{ ano: 2026, trimestre: "Q3" }], "2026-12-15")).toBeNull();
  });
});
