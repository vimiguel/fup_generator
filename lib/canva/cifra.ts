// Cifra dos tokens do Canva guardados no banco (D14, SPEC-028): AES-256-GCM com a chave numa variável de ambiente.
// A chave é qualquer texto longo e aleatório; vira 32 bytes por SHA-256. Formato guardado: "v1.<iv>.<tag>.<dados>".
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export const VARIAVEL_CHAVE = "CANVA_CHAVE_CRIPTOGRAFIA";

/** Chave ausente, trocada ou texto adulterado: o token guardado não serve; é preciso conectar de novo. */
export class ErroCifra extends Error {}

function chave(segredo: string): Buffer {
  if (!segredo || segredo.trim().length < 16) {
    throw new ErroCifra(`Falta ${VARIAVEL_CHAVE} (texto aleatório com 16 caracteres ou mais) nas variáveis de ambiente.`);
  }
  return createHash("sha256").update(segredo).digest();
}

export function cifrar(texto: string, segredo: string): string {
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chave(segredo), iv);
  const dados = Buffer.concat([cifra.update(texto, "utf8"), cifra.final()]);
  return ["v1", iv, cifra.getAuthTag(), dados].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function decifrar(guardado: string, segredo: string): string {
  const k = chave(segredo);
  const [versao, iv, tag, dados] = guardado.split(".");
  if (versao !== "v1" || !iv || !tag || dados === undefined) throw new ErroCifra("Token guardado em formato desconhecido.");
  try {
    const decifra = createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64url"));
    decifra.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decifra.update(Buffer.from(dados, "base64url")), decifra.final()]).toString("utf8");
  } catch {
    throw new ErroCifra("Não foi possível decifrar o token guardado (chave trocada?).");
  }
}
