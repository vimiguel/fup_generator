// Sessão por senha única (D8, SPEC-004). Sem SESSION_SECRET no MVP: a chave deriva de APP_PASSWORD.
// Trocar APP_PASSWORD derruba todas as sessões. Usa Web Crypto (funciona no proxy e no servidor).

export const COOKIE_SESSAO = "sessao";
export const VALIDADE_SEGUNDOS = 7 * 24 * 60 * 60;

const codificador = new TextEncoder();

async function chaveHmac(material: string | Uint8Array): Promise<CryptoKey> {
  const bytes = typeof material === "string" ? codificador.encode(material) : material;
  return crypto.subtle.importKey("raw", bytes as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

function paraHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

function deHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

function chaveDaSessao(senha: string): Promise<CryptoKey> {
  return chaveHmac(`fup-generator:sessao:${senha}`);
}

/** Crachá de sessão: "<expira em (s)>.<assinatura HMAC>". */
export async function criarToken(senha: string, agoraMs: number = Date.now()): Promise<string> {
  const expira = String(Math.floor(agoraMs / 1000) + VALIDADE_SEGUNDOS);
  const assinatura = await crypto.subtle.sign("HMAC", await chaveDaSessao(senha), codificador.encode(expira));
  return `${expira}.${paraHex(assinatura)}`;
}

/** Falha fechada: sem senha configurada, nenhum crachá é válido. */
export async function tokenValido(
  token: string | undefined,
  senha: string | undefined,
  agoraMs: number = Date.now(),
): Promise<boolean> {
  if (!senha || !token) return false;
  const [expira, assinatura, ...resto] = token.split(".");
  if (resto.length > 0 || !/^\d{1,12}$/.test(expira ?? "") || !/^[0-9a-f]{64}$/.test(assinatura ?? "")) {
    return false;
  }
  if (Number(expira) * 1000 <= agoraMs) return false;
  // verify compara a assinatura em tempo constante.
  return crypto.subtle.verify(
    "HMAC",
    await chaveDaSessao(senha),
    deHex(assinatura) as BufferSource,
    codificador.encode(expira),
  );
}

/** Compara a senha digitada em tempo constante (SPEC-004, seção 7). */
export async function senhaConfere(digitada: string, senha: string | undefined): Promise<boolean> {
  if (!senha) return false;
  const chave = await chaveHmac(crypto.getRandomValues(new Uint8Array(32)));
  const esperada = await crypto.subtle.sign("HMAC", chave, codificador.encode(senha));
  return crypto.subtle.verify("HMAC", chave, esperada, codificador.encode(digitada));
}

/** Depois de entrar, só volta para páginas do próprio app. */
export function destinoSeguro(destino: string | null | undefined): string {
  if (!destino || !destino.startsWith("/") || destino.startsWith("//") || destino.startsWith("/\\")) {
    return "/";
  }
  return destino;
}
