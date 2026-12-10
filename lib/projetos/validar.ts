// Validação do formulário de Projeto (SPEC-007). Sem banco: a duplicidade (RN06) fica em cadastrar.ts.
import type { DadosProjeto } from "../db";
import { ERRO_CAMPO_OBRIGATORIO, extrairIdNotion } from "../notion/extrair-id";

/** Campos do formulário, com os nomes usados na tela. */
export type CampoFormulario =
  | "nome"
  | "descricao"
  | "analista_responsavel"
  | "link_pagina"
  | "link_stakeholders"
  | "link_roadmap";

export type ValoresFormulario = Record<CampoFormulario, string>;
export type ErrosFormulario = Partial<Record<CampoFormulario | "geral", string>>;

export type ResultadoValidacao = { ok: true; dados: DadosProjeto } | { ok: false; erros: ErrosFormulario };

// RN10: limites de tamanho.
export const LIMITE_NOME = 120;
export const LIMITE_DESCRICAO = 1000;

export const ERRO_LINKS_IGUAIS = "os links da página, de Stakeholders e de Roadmap devem ser diferentes";

const LINKS: { campo: CampoFormulario; destino: "notion_page_id" | "stakeholders_db_id" | "roadmap_db_id" }[] = [
  { campo: "link_pagina", destino: "notion_page_id" },
  { campo: "link_stakeholders", destino: "stakeholders_db_id" },
  { campo: "link_roadmap", destino: "roadmap_db_id" },
];

/** Lê os seis campos de um FormData, sem espaços nas pontas. */
export function lerFormulario(formulario: FormData): ValoresFormulario {
  const ler = (campo: CampoFormulario) => String(formulario.get(campo) ?? "").trim();
  return {
    nome: ler("nome"),
    descricao: ler("descricao"),
    analista_responsavel: ler("analista_responsavel"),
    link_pagina: ler("link_pagina"),
    link_stakeholders: ler("link_stakeholders"),
    link_roadmap: ler("link_roadmap"),
  };
}

export function validarProjeto(entrada: ValoresFormulario): ResultadoValidacao {
  const valores = Object.fromEntries(
    Object.entries(entrada).map(([campo, valor]) => [campo, valor.trim()]),
  ) as ValoresFormulario;
  const erros: ErrosFormulario = {};

  // RN05: obrigatórios. RN10: limites de tamanho.
  if (!valores.nome) erros.nome = ERRO_CAMPO_OBRIGATORIO;
  else if (valores.nome.length > LIMITE_NOME) erros.nome = `máximo de ${LIMITE_NOME} caracteres`;

  if (!valores.descricao) erros.descricao = ERRO_CAMPO_OBRIGATORIO;
  else if (valores.descricao.length > LIMITE_DESCRICAO)
    erros.descricao = `máximo de ${LIMITE_DESCRICAO.toLocaleString("pt-BR")} caracteres`;

  if (!valores.analista_responsavel) erros.analista_responsavel = ERRO_CAMPO_OBRIGATORIO;

  // RN04 e RN07: só o ID extraído vale; link inválido é recusado com o motivo.
  const ids: Partial<Record<(typeof LINKS)[number]["destino"], string>> = {};
  for (const { campo, destino } of LINKS) {
    const resultado = extrairIdNotion(valores[campo]);
    if (resultado.ok) ids[destino] = resultado.id;
    else erros[campo] = resultado.erro;
  }

  // RN10: os três links devem ser diferentes entre si.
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
      nome: valores.nome,
      descricao: valores.descricao,
      analista_responsavel: valores.analista_responsavel,
      notion_page_id: ids.notion_page_id!,
      stakeholders_db_id: ids.stakeholders_db_id!,
      roadmap_db_id: ids.roadmap_db_id!,
    },
  };
}
