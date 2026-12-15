import { describe, expect, it, vi } from "vitest";
import { escolherSelo, selosNecessarios, valoresSemSelo, type ConteudoAnalise } from "./campos";
import { garantirSelos } from "./selos";

// SPEC-029, critérios [auto].
const VALORES: Record<string, string> = {
  Crítica: "critica.png",
  Alta: "alta.png",
  Média: "media.png",
  Baixa: "baixa.png",
  Entregue: "entregue.png",
  "Em homologação": "em-homologacao.png",
  "Em andamento": "em-andamento.png",
  Parado: "parado.png",
  Backlog: "backlog.png",
};

describe("selos de cor (SPEC-029)", () => {
  it("cada um dos 10 valores usa a imagem daquele valor", () => {
    for (const [valor, arquivo] of Object.entries(VALORES)) expect(escolherSelo(valor)).toBe(arquivo);
    expect(escolherSelo("")).toBe("vazio.png");
    expect(escolherSelo(undefined)).toBe("vazio.png");
  });

  it("maiúsculas e acentos não contam", () => {
    expect(escolherSelo("CRITICA")).toBe("critica.png");
    expect(escolherSelo("em homologacao")).toBe("em-homologacao.png");
  });

  it("valor desconhecido usa o selo vazio e aparece na lista de avisos", () => {
    expect(escolherSelo("Cancelado")).toBe("vazio.png");
    const entregas = [
      { prioridade: "Crítica", status: "Cancelado" },
      { prioridade: "Urgente", status: "Em homologação" },
      { prioridade: "", status: "Cancelado" },
    ];
    expect(valoresSemSelo(entregas)).toEqual(["Cancelado", "Urgente"]);
  });

  it("a grade usa o selo vazio para valor sem cor", () => {
    const c = {
      entregas: [{ entrega: "A", prioridade: "Crítica", status: "Cancelado", prazo: "", replanejamento: "", data_entrega: "" }],
    } as unknown as ConteudoAnalise;
    const selos = selosNecessarios(c);
    expect(selos.E1_SELO_PRIORIDADE).toBe("critica.png");
    expect(selos.E1_SELO_STATUS).toBe("vazio.png");
  });

  it("envia só os selos que faltam, um por vez, e guarda cada referência", async () => {
    const enviar = vi.fn(async (arquivo: string, imagem: Buffer) => (imagem.length ? `asset-${arquivo}` : ""));
    const gravar = vi.fn(async () => {});
    const selos = await garantirSelos(["critica.png", "alta.png", "critica.png", "parado.png"], {
      guardados: { "alta.png": "asset-antigo" },
      enviar,
      gravar,
    });
    expect(enviar.mock.calls.map((c) => c[0])).toEqual(["critica.png", "parado.png"]);
    expect(enviar.mock.calls[0]?.[1].subarray(1, 4).toString()).toBe("PNG");
    expect(gravar).toHaveBeenCalledTimes(2);
    expect(selos).toEqual({ "alta.png": "asset-antigo", "critica.png": "asset-critica.png", "parado.png": "asset-parado.png" });
  });

  it("selo já guardado não é enviado de novo", async () => {
    const enviar = vi.fn();
    await garantirSelos(["alta.png"], { guardados: { "alta.png": "a1" }, enviar, gravar: vi.fn() });
    expect(enviar).not.toHaveBeenCalled();
  });
});
