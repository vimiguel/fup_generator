// Extrai o ID do Notion a partir do link colado pelo usuário (SPEC-006, D2, D3).
// Só lê o texto do link: não chama o Notion nem o LLM.

/** Resultado da extração: o ID (32 caracteres, minúsculos, sem hífens) ou o motivo do erro. */
export type ResultadoExtracao = { ok: true; id: string } | { ok: false; erro: string };

export const ERRO_CAMPO_OBRIGATORIO = "campo obrigatório";
export const ERRO_NAO_E_NOTION = "não é um link do Notion";
export const ERRO_SEM_ID = "não foi possível encontrar o ID da página no link";

// notion.site (páginas publicadas) fica de fora: a mensagem pede o link interno.
const DOMINIOS_NOTION = new Set(["notion.so", "www.notion.so", "app.notion.com"]);

const ID_PURO = /^[0-9a-f]{32}$/i;
const ID_COM_HIFENS = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ID_COM_HIFENS_NO_FIM = /(?:^|-)([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const ID_NO_FIM = /(?:^|-)([0-9a-f]{32})$/i;

function normalizar(id: string): string {
  return id.replaceAll("-", "").toLowerCase();
}

/**
 * RN04: devolve só o ID; o link não é guardado.
 * RN07: o que não é um link do Notion com ID é recusado com o motivo.
 */
export function extrairIdNotion(texto: string): ResultadoExtracao {
  const valor = texto.trim();
  if (valor === "") return { ok: false, erro: ERRO_CAMPO_OBRIGATORIO };

  // ID puro, sem link.
  if (ID_PURO.test(valor) || ID_COM_HIFENS.test(valor)) {
    return { ok: true, id: normalizar(valor) };
  }

  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(valor) ? valor : `https://${valor}`);
  } catch {
    return { ok: false, erro: ERRO_NAO_E_NOTION };
  }
  if (!["http:", "https:"].includes(url.protocol) || !DOMINIOS_NOTION.has(url.hostname.toLowerCase())) {
    return { ok: false, erro: ERRO_NAO_E_NOTION };
  }

  // O ID fica no fim do último trecho do caminho; o que vem depois de ? (visão) ou # é ignorado.
  const trechos = url.pathname.split("/").filter(Boolean);
  const ultimo = trechos.at(-1) ?? "";
  const achado = ultimo.match(ID_COM_HIFENS_NO_FIM) ?? ultimo.match(ID_NO_FIM);
  if (!achado) return { ok: false, erro: ERRO_SEM_ID };

  return { ok: true, id: normalizar(achado[1]) };
}
