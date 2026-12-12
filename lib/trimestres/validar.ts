// Validação do formulário de Trimestre do projeto (SPEC-013, D12). Sem banco: duplicidades ficam em salvar.ts.
import type { DadosTrimestre } from "../db";
import type { Trimestre } from "../generated/prisma/enums";
import { ERRO_CAMPO_OBRIGATORIO, extrairIdNotion } from "../notion/extrair-id";

/** Anos aceitos no formulário (decisão do PMO na SPEC-013). */
export const ANOS = [2024, 2025, 2026, 2027] as const;
export const TRIMESTRES: readonly Trimestre[] = ["Q1", "Q2", "Q3", "Q4"];

export type CampoTrimestre =
  | "ano"
  | "trimestre"
  | "link_pagina"
  | "link_stakeholders"
  | "link_roadmap"
  | "link_evolucoes";

export type ValoresTrimestre = Record<CampoTrimestre, string>;
export type ErrosTrimestre = Partial<Record<CampoTrimestre | "geral", string>>;
export type EstadoTrimestre = { valores: ValoresTrimestre; erros: ErrosTrimestre; tentativa: number };
export type ResultadoValidacaoTrimestre = { ok: true; dados: DadosTrimestre } | { ok: false; erros: ErrosTrimestre };

export const ERRO_ANO = `escolha um ano entre ${ANOS[0]} e ${ANOS[ANOS.length - 1]}`;
export const ERRO_TRIMESTRE = "escolha Q1, Q2, Q3 ou Q4";
export const ERRO_LINKS_IGUAIS = "os 4 links do trimestre devem ser diferentes";

export const VALORES_VAZIOS: ValoresTrimestre = {
  ano: "",
  trimestre: "",
  link_pagina: "",
  link_stakeholders: "",
  link_roadmap: "",
  link_evolucoes: "",
};

type Destino = "notion_page_id" | "stakeholders_db_id" | "roadmap_db_id" | "evolucoes_db_id";
const LINKS: { campo: CampoTrimestre; destino: Destino }[] = [
  { campo: "link_pagina", destino: "notion_page_id" },
  { campo: "link_stakeholders", destino: "stakeholders_db_id" },
  { campo: "link_roadmap", destino: "roadmap_db_id" },
  { campo: "link_evolucoes", destino: "evolucoes_db_id" },
];

/** Rótulo curto do trimestre, ex.: "2026 Q4". */
export function rotuloTrimestre(t: { ano: number; trimestre: string }): string {
  return `${t.ano} ${t.trimestre}`;
}

/** Lê os campos de um FormData, sem espaços nas pontas. */
export function lerTrimestre(formulario: FormData): ValoresTrimestre {
  const ler = (campo: CampoTrimestre) => String(formulario.get(campo) ?? "").trim();
  return {
    ano: ler("ano"),
    trimestre: ler("trimestre"),
    link_pagina: ler("link_pagina"),
    link_stakeholders: ler("link_stakeholders"),
    link_roadmap: ler("link_roadmap"),
    link_evolucoes: ler("link_evolucoes"),
  };
}

export function validarTrimestre(entrada: ValoresTrimestre): ResultadoValidacaoTrimestre {
  const valores = Object.fromEntries(
    Object.entries(entrada).map(([campo, valor]) => [campo, valor.trim()]),
  ) as ValoresTrimestre;
  const erros: ErrosTrimestre = {};

  // RN14: ano e trimestre obrigatórios; anos de 2024 a 2027 (SPEC-013).
  const ano = Number(valores.ano);
  if (!valores.ano) erros.ano = ERRO_CAMPO_OBRIGATORIO;
  else if (!(ANOS as readonly number[]).includes(ano)) erros.ano = ERRO_ANO;

  if (!valores.trimestre) erros.trimestre = ERRO_CAMPO_OBRIGATORIO;
  else if (!TRIMESTRES.includes(valores.trimestre as Trimestre)) erros.trimestre = ERRO_TRIMESTRE;

  // RN13 e RN07: só o ID extraído vale; link inválido é recusado com o motivo. RN14: os 4 são obrigatórios.
  const ids: Partial<Record<Destino, string>> = {};
  for (const { campo, destino } of LINKS) {
    const resultado = extrairIdNotion(valores[campo]);
    if (resultado.ok) ids[destino] = resultado.id;
    else erros[campo] = resultado.erro;
  }

  // RN16: os 4 links devem ser diferentes entre si.
  const extraidos = LINKS.filter(({ destino }) => ids[destino]);
  for (const [i, a] of extraidos.entries()) {
    for (const b of extraidos.slice(i + 1)) {
      if (ids[a.destino] === ids[b.destino]) {
        erros[a.campo] ??= ERRO_LINKS_IGUAIS;
        erros[b.campo] ??= ERRO_LINKS_IGUAIS;
      }
    }
  }

  if (Object.keys(erros).length > 0) return { ok: false, erros };

  return {
    ok: true,
    dados: {
      ano,
      trimestre: valores.trimestre as Trimestre,
      notion_page_id: ids.notion_page_id!,
      stakeholders_db_id: ids.stakeholders_db_id!,
      roadmap_db_id: ids.roadmap_db_id!,
      evolucoes_db_id: ids.evolucoes_db_id!,
    },
  };
}

/** Valores do formulário de edição a partir do Trimestre salvo (links montados pelos IDs, RN13). */
export function valoresDoTrimestre(t: {
  ano: number;
  trimestre: string;
  notion_page_id: string;
  stakeholders_db_id: string;
  roadmap_db_id: string;
  evolucoes_db_id: string | null;
}): ValoresTrimestre {
  const link = (id: string | null) => (id ? `https://app.notion.com/p/${id}` : "");
  return {
    ano: String(t.ano),
    trimestre: t.trimestre,
    link_pagina: link(t.notion_page_id),
    link_stakeholders: link(t.stakeholders_db_id),
    link_roadmap: link(t.roadmap_db_id),
    link_evolucoes: link(t.evolucoes_db_id),
  };
}
