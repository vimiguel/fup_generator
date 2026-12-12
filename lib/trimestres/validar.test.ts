// Critérios [auto] da SPEC-013 que não dependem do banco.
import { describe, expect, it } from "vitest";
import { ERRO_CAMPO_OBRIGATORIO, ERRO_NAO_E_NOTION } from "../notion/extrair-id.ts";
import {
  ANOS,
  ERRO_ANO,
  ERRO_LINKS_IGUAIS,
  ERRO_TRIMESTRE,
  TRIMESTRES,
  lerTrimestre,
  rotuloTrimestre,
  validarTrimestre,
  valoresDoTrimestre,
  type ValoresTrimestre,
} from "./validar.ts";

// Links dos projetos de teste (formato do Notion).
function valido(): ValoresTrimestre {
  return {
    ano: "2026",
    trimestre: "Q4",
    link_pagina: "https://app.notion.com/p/Q2-Antifraude-em-Pagamentos-432b4fdf253e81589893cf6f7eb9570a",
    link_stakeholders: "https://app.notion.com/p/24eb4fdf253e8392a25d819e18377463?v=3e9b4fdf253e83aa9b660870bc53d463",
    link_roadmap: "https://app.notion.com/p/596b4fdf253e838281cb8160f5cece78?v=819b4fdf253e8279b1f588bcc889d98b",
    link_evolucoes: "https://app.notion.com/p/434b4fdf253e8137b1f3000b16ca3bed",
  };
}

describe("validarTrimestre (SPEC-013)", () => {
  it("ano, trimestre e 4 links válidos e diferentes devolvem os 4 IDs (RN13)", () => {
    expect(validarTrimestre(valido())).toEqual({
      ok: true,
      dados: {
        ano: 2026,
        trimestre: "Q4",
        notion_page_id: "432b4fdf253e81589893cf6f7eb9570a",
        stakeholders_db_id: "24eb4fdf253e8392a25d819e18377463",
        roadmap_db_id: "596b4fdf253e838281cb8160f5cece78",
        evolucoes_db_id: "434b4fdf253e8137b1f3000b16ca3bed",
      },
    });
  });

  it.each(Object.keys(valido()) as (keyof ValoresTrimestre)[])(
    "campo obrigatório vazio é apontado: %s (RN14)",
    (campo) => {
      const r = validarTrimestre({ ...valido(), [campo]: "  " });
      expect(r).toEqual({ ok: false, erros: { [campo]: ERRO_CAMPO_OBRIGATORIO } });
    },
  );

  it("link inválido diz o campo e o motivo (RN07)", () => {
    const r = validarTrimestre({ ...valido(), link_evolucoes: "https://google.com/x" });
    expect(r).toEqual({ ok: false, erros: { link_evolucoes: ERRO_NAO_E_NOTION } });
  });

  it("dois links iguais são recusados nos dois campos (RN16)", () => {
    const v = valido();
    const r = validarTrimestre({ ...v, link_evolucoes: v.link_roadmap });
    expect(r).toEqual({ ok: false, erros: { link_roadmap: ERRO_LINKS_IGUAIS, link_evolucoes: ERRO_LINKS_IGUAIS } });
  });

  it("o formulário só oferece os anos de 2024 a 2027 e os trimestres Q1 a Q4", () => {
    expect([...ANOS]).toEqual([2024, 2025, 2026, 2027]);
    expect([...TRIMESTRES]).toEqual(["Q1", "Q2", "Q3", "Q4"]);
  });

  it.each(["2023", "2028", "abc"])("ano fora da lista é recusado: %s", (ano) => {
    expect(validarTrimestre({ ...valido(), ano })).toEqual({ ok: false, erros: { ano: ERRO_ANO } });
  });

  it("trimestre fora de Q1 a Q4 é recusado", () => {
    expect(validarTrimestre({ ...valido(), trimestre: "Q5" })).toEqual({
      ok: false,
      erros: { trimestre: ERRO_TRIMESTRE },
    });
  });

  it("lerTrimestre remove espaços nas pontas; rótulo é 'ano trimestre'", () => {
    const f = new FormData();
    f.set("ano", " 2026 ");
    expect(lerTrimestre(f).ano).toBe("2026");
    expect(lerTrimestre(f).link_pagina).toBe("");
    expect(rotuloTrimestre({ ano: 2026, trimestre: "Q4" })).toBe("2026 Q4");
  });

  it("o formulário preenchido com o trimestre salvo passa na validação sem mudanças", () => {
    const r = validarTrimestre(valido());
    if (!r.ok) throw new Error("exemplo inválido");
    expect(validarTrimestre(valoresDoTrimestre(r.dados))).toEqual(r);
  });

  it("trimestre vindo da migração abre com o link de Evoluções vazio", () => {
    const r = validarTrimestre(valido());
    if (!r.ok) throw new Error("exemplo inválido");
    expect(valoresDoTrimestre({ ...r.dados, evolucoes_db_id: null }).link_evolucoes).toBe("");
  });
});
