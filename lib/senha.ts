import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";

// Senha do usuário (D16, SPEC-041). Só crypto nativo do Node. Sem imports do app: o script do dono também usa.

/** Hash lento (scrypt) com sal aleatório por senha. Formato: scrypt$<sal>$<hash>. */
export function gerarHash(senha: string): string {
  const sal = randomBytes(16);
  const hash = scryptSync(senha, sal, 32);
  return `scrypt$${sal.toString("base64url")}$${hash.toString("base64url")}`;
}

// Hash falso: com e-mail inexistente, a conferência leva o mesmo tempo (não revela se o e-mail existe).
let hashFalso: string | null = null;

/** Confere em tempo constante. Sem hash (e-mail inexistente), confere contra o hash falso e devolve false. */
export function conferirHash(senha: string, senhaHash: string | null): boolean {
  hashFalso ??= gerarHash(randomBytes(16).toString("hex"));
  const [tipo, sal, hash, ...resto] = (senhaHash ?? hashFalso).split("$");
  if (tipo !== "scrypt" || !sal || !hash || resto.length) return false;
  const esperado = Buffer.from(hash, "base64url");
  const calculado = scryptSync(senha, Buffer.from(sal, "base64url"), esperado.length);
  return timingSafeEqual(calculado, esperado) && senhaHash !== null;
}

/** Marca curta da senha atual, guardada no cookie: se o hash mudar, a sessão cai (SPEC-041). */
export function marcaDaSenha(senhaHash: string): string {
  return createHash("sha256").update(senhaHash).digest("base64url").slice(0, 16);
}

/** RN42: e-mail em minúsculas e sem espaços nas pontas. */
export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

// RN43 (SPEC-042): 12 caracteres, minúsculas e números, sem os ambíguos 0, o, 1, l.
export const ALFABETO_SENHA = "abcdefghijkmnpqrstuvwxyz23456789";

export function gerarSenha(): string {
  let senha = "";
  for (let i = 0; i < 12; i++) senha += ALFABETO_SENHA[randomInt(ALFABETO_SENHA.length)];
  return senha;
}
