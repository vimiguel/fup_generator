import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { marcaDaSenha } from "./senha";

// Sessão por usuário (D16, SPEC-041; substitui a senha única da SPEC-004).
// Cookie: "<usuario_id>.<marca da senha>.<expira em (s)>.<assinatura HMAC>". Nunca leva a senha.
// Assinado com SESSAO_SEGREDO: trocar o segredo derruba todas as sessões. Sem banco: roda no proxy.

export const COOKIE_SESSAO = "sessao";
export const VALIDADE_SEGUNDOS = 7 * 24 * 60 * 60;

const segredo = () => process.env.SESSAO_SEGREDO?.trim() || null;

/** Falha fechada: sem SESSAO_SEGREDO, ninguém entra. */
export function acessoConfigurado(): boolean {
  return segredo() !== null;
}

const assinar = (conteudo: string, chave: string) => createHmac("sha256", chave).update(conteudo).digest("base64url");

/** Compara em tempo constante, mesmo com tamanhos diferentes. */
export function iguais(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function criarToken(usuarioId: string, senhaHash: string, agoraMs: number = Date.now()): string {
  const chave = segredo();
  if (!chave) throw new Error("SESSAO_SEGREDO não definida.");
  const expira = String(Math.floor(agoraMs / 1000) + VALIDADE_SEGUNDOS);
  const conteudo = `${usuarioId}.${marcaDaSenha(senhaHash)}.${expira}`;
  return `${conteudo}.${assinar(conteudo, chave)}`;
}

/** Confere assinatura e validade. Não confere o banco: isso é o verificarUsuario() (lib/acesso.ts). */
export function lerToken(
  token: string | undefined,
  agoraMs: number = Date.now(),
): { usuario_id: string; marca: string } | null {
  const chave = segredo();
  if (!chave || !token) return null;
  const [usuario_id, marca, expira, assinatura, ...resto] = token.split(".");
  if (resto.length || !usuario_id || !marca || !assinatura || !/^\d{1,12}$/.test(expira ?? "")) return null;
  if (!iguais(assinatura, assinar(`${usuario_id}.${marca}.${expira}`, chave))) return null;
  if (Number(expira) * 1000 <= agoraMs) return null;
  return { usuario_id, marca };
}

/** Depois de entrar, só volta para páginas do próprio app. */
export function destinoSeguro(destino: string | null | undefined): string {
  if (!destino || !destino.startsWith("/") || destino.startsWith("//") || destino.startsWith("/\\")) {
    return "/";
  }
  return destino;
}
