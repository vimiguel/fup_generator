// Critérios [auto] da SPEC-006.
import { describe, expect, it } from "vitest";
import {
  ERRO_CAMPO_OBRIGATORIO,
  ERRO_NAO_E_NOTION,
  ERRO_SEM_ID,
  extrairIdNotion,
} from "./extrair-id.ts";

describe("extrairIdNotion (SPEC-006)", () => {
  it("extrai o ID de um link de página com nome antes do ID", () => {
    expect(extrairIdNotion("https://app.notion.com/p/Q2-PIX-efcb4fdf253e82bbb2a6810c720c79c4")).toEqual({
      ok: true,
      id: "efcb4fdf253e82bbb2a6810c720c79c4",
    });
  });

  it("extrai o ID do banco e ignora o ID da visão (?v=)", () => {
    expect(
      extrairIdNotion(
        "https://app.notion.com/p/24eb4fdf253e8392a25d819e18377463?v=3e9b4fdf253e83aa9b660870bc53d463",
      ),
    ).toEqual({ ok: true, id: "24eb4fdf253e8392a25d819e18377463" });
  });

  it("extrai o ID de um link notion.so com workspace e título", () => {
    expect(extrairIdNotion("https://www.notion.so/workspace/Titulo-596b4fdf253e838281cb8160f5cece78")).toEqual({
      ok: true,
      id: "596b4fdf253e838281cb8160f5cece78",
    });
  });

  it("normaliza ID com hífens e maiúsculas", () => {
    expect(extrairIdNotion("https://www.notion.so/EFCB4FDF-253E-82BB-B2A6-810C720C79C4")).toEqual({
      ok: true,
      id: "efcb4fdf253e82bbb2a6810c720c79c4",
    });
    expect(extrairIdNotion("https://app.notion.com/p/Q2-PIX-EFCB4FDF253E82BBB2A6810C720C79C4")).toEqual({
      ok: true,
      id: "efcb4fdf253e82bbb2a6810c720c79c4",
    });
  });

  it("recusa link de outro site", () => {
    expect(extrairIdNotion("https://google.com/efcb4fdf253e82bbb2a6810c720c79c4")).toEqual({
      ok: false,
      erro: ERRO_NAO_E_NOTION,
    });
  });

  it("recusa link do Notion sem ID", () => {
    expect(extrairIdNotion("https://www.notion.so/")).toEqual({ ok: false, erro: ERRO_SEM_ID });
  });

  it("recusa texto vazio ou só espaços", () => {
    expect(extrairIdNotion("")).toEqual({ ok: false, erro: ERRO_CAMPO_OBRIGATORIO });
    expect(extrairIdNotion("   \n ")).toEqual({ ok: false, erro: ERRO_CAMPO_OBRIGATORIO });
  });

  it("aceita o ID puro, sem link (com ou sem hífens)", () => {
    expect(extrairIdNotion("efcb4fdf253e82bbb2a6810c720c79c4")).toEqual({
      ok: true,
      id: "efcb4fdf253e82bbb2a6810c720c79c4",
    });
    expect(extrairIdNotion("efcb4fdf-253e-82bb-b2a6-810c720c79c4")).toEqual({
      ok: true,
      id: "efcb4fdf253e82bbb2a6810c720c79c4",
    });
  });

  it("recusa link de página publicada (notion.site)", () => {
    expect(extrairIdNotion("https://exemplo.notion.site/Pagina-efcb4fdf253e82bbb2a6810c720c79c4")).toEqual({
      ok: false,
      erro: ERRO_NAO_E_NOTION,
    });
  });

  it("casos de borda: espaços nas pontas e link sem https://", () => {
    expect(extrairIdNotion("  app.notion.com/p/Q2-PIX-efcb4fdf253e82bbb2a6810c720c79c4 \n")).toEqual({
      ok: true,
      id: "efcb4fdf253e82bbb2a6810c720c79c4",
    });
  });
});
