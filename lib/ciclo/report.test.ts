// Report do ciclo (SPEC-034): critérios [auto] 1 a 3, sem banco nem Canva.
import { describe, expect, it, vi } from "vitest";
import { gerarPaginaDoProjeto, juntarReportDoCiclo, motivoParaNaoGerar, tituloDoReport, type CicloLido, type DepsReport } from "./report";
import { gerarReportDoCiclo } from "./sequencia-report";

const projeto = (id: string, nome: string, status = "aprovada") => ({ id, nome, analises: [{ status, conteudo: { id } }] });

function deps(ciclo: CicloLido, conectado = true) {
  return {
    buscarCiclo: vi.fn(async () => ciclo),
    conectado: vi.fn(async () => conectado),
    token: vi.fn(async () => "tok"),
    montarPagina: vi.fn<DepsReport["montarPagina"]>(async (c) => `DES${(c as unknown as { id: string }).id}`),
    juntar: vi.fn<DepsReport["juntar"]>(async () => "https://www.canva.com/design/DAJUNTO/edit"),
    salvarLink: vi.fn<DepsReport["salvarLink"]>(async () => true),
  } satisfies DepsReport;
}

const quatro: CicloLido = {
  id: "c1",
  data_referencia: "2026-12-15",
  status: "aberto",
  projetos: [projeto("p1", "Antifraude"), projeto("p2", "App"), projeto("p3", "Cobrança"), projeto("p4", "Onboarding")],
};

describe("SPEC-034: gerar o report do ciclo", () => {
  it("recusa com o motivo e não chama o Canva com análise em rascunho ou Canva desconectado", async () => {
    const rascunho = { ...quatro, projetos: [projeto("p1", "Antifraude"), projeto("p2", "App", "rascunho")] };
    const d1 = deps(rascunho);
    expect(await gerarPaginaDoProjeto("c1", "p1", d1)).toEqual({ ok: false, erro: expect.stringContaining("Aprove todas") });
    const d2 = deps(quatro, false);
    expect(await juntarReportDoCiclo("c1", {}, d2)).toEqual({ ok: false, erro: expect.stringContaining("Conecte o Canva") });
    for (const d of [d1, d2]) {
      expect(d.token).not.toHaveBeenCalled();
      expect(d.montarPagina).not.toHaveBeenCalled();
      expect(d.juntar).not.toHaveBeenCalled();
    }
    expect(motivoParaNaoGerar({ aberto: true, conectado: true, projetos: [] })).toBe("O ciclo não tem projetos.");
    expect(motivoParaNaoGerar({ aberto: true, conectado: true, projetos: [{ aprovada: true }] })).toBeNull();
  });

  it("junta na ordem do ciclo, com o título FUP · dd/mm/aaaa, e salva só o link permanente", async () => {
    const d = deps(quatro);
    const paginas = { p4: "DESp4xx", p2: "DESp2xx", p1: "DESp1xx", p3: "DESp3xx" };
    const r = await juntarReportDoCiclo("c1", paginas, d);
    expect(r).toEqual({ ok: true, valor: "https://www.canva.com/design/DAJUNTO/edit" });
    expect(d.juntar).toHaveBeenCalledWith("tok", ["DESp1xx", "DESp2xx", "DESp3xx", "DESp4xx"], "FUP · 15/12/2026");
    expect(d.salvarLink).toHaveBeenCalledWith("c1", "https://www.canva.com/design/DAJUNTO/edit");
    expect(tituloDoReport("2026-01-05")).toBe("FUP · 05/01/2026");
  });

  it("falta a página de um projeto: não junta nem salva", async () => {
    const d = deps(quatro);
    expect((await juntarReportDoCiclo("c1", { p1: "DESp1xx" }, d)).ok).toBe(false);
    expect(d.juntar).not.toHaveBeenCalled();
    expect(d.salvarLink).not.toHaveBeenCalled();
  });

  it("montagem que falha diz o projeto e o motivo; desconexão pede para conectar de novo", async () => {
    const d = deps(quatro);
    d.montarPagina.mockRejectedValueOnce(new Error("O quadro do report comporta até 10 entregas; esta análise tem 11."));
    expect(await gerarPaginaDoProjeto("c1", "p3", d)).toEqual({
      ok: false,
      erro: "Cobrança: O quadro do report comporta até 10 entregas; esta análise tem 11.",
    });
  });

  it("falha no 3º projeto: para, não junta e mostra o projeto e o motivo", async () => {
    const pagina = vi.fn(async (id: string) =>
      id === "p3" ? ({ ok: false, erro: "Cobrança: falha do Canva" } as const) : ({ ok: true, valor: `DES${id}` } as const),
    );
    const juntar = vi.fn();
    const estados: { erro?: string; prontos: string[] }[] = [];
    const link = await gerarReportDoCiclo(quatro.projetos, { pagina, juntar }, (p) => estados.push(p));
    expect(link).toBeNull();
    expect(pagina).toHaveBeenCalledTimes(3);
    expect(juntar).not.toHaveBeenCalled();
    expect(estados.at(-1)).toEqual({ rodando: false, prontos: ["p1", "p2"], erro: "Cobrança: falha do Canva" });
  });

  it("sequência completa: uma página por projeto, na ordem, e a junção no fim", async () => {
    const pagina = vi.fn(async (id: string) => ({ ok: true, valor: `DES${id}` }) as const);
    const juntar = vi.fn(async () => ({ ok: true, valor: "https://www.canva.com/design/DAJUNTO/edit" }) as const);
    const link = await gerarReportDoCiclo(quatro.projetos, { pagina, juntar }, () => {});
    expect(pagina.mock.calls.map((c) => c[0])).toEqual(["p1", "p2", "p3", "p4"]);
    expect(juntar).toHaveBeenCalledWith({ p1: "DESp1", p2: "DESp2", p3: "DESp3", p4: "DESp4" });
    expect(link).toBe("https://www.canva.com/design/DAJUNTO/edit");
  });
});
