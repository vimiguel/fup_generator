import { buscarUsuarioPorEmail, criarUsuario, eEmailRepetido, trocarSenhaDoUsuario } from "./db";
import { gerarHash, gerarSenha, normalizarEmail } from "./senha";

// Liberar acesso e gerar nova senha (D16, SPEC-042). Toda função confere de novo, no servidor, se quem pede é o dono (RN44).

type Solicitante = { perfil: "dono" | "coordenador" };

export type ResultadoAcesso =
  | { tipo: "negado" }
  | { tipo: "invalido" }
  | { tipo: "existente"; email: string }
  | { tipo: "inexistente" }
  | { tipo: "senha"; email: string; senha: string };

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** RN42: e-mail normalizado; inválido ou com mais de 254 caracteres é recusado. */
export function emailValido(email: string): boolean {
  return email.length <= 254 && FORMATO_EMAIL.test(email);
}

/** E-mail novo → usuário coordenador pendente (RN45) e a senha, que só existe nesta resposta (RN43). */
export async function criarAcesso(solicitante: Solicitante, emailDigitado: string): Promise<ResultadoAcesso> {
  if (solicitante.perfil !== "dono") return { tipo: "negado" };
  const email = normalizarEmail(emailDigitado);
  if (!emailValido(email)) return { tipo: "invalido" };
  if (await buscarUsuarioPorEmail(email)) return { tipo: "existente", email };
  const senha = gerarSenha();
  try {
    await criarUsuario(email, gerarHash(senha));
  } catch (erro) {
    if (eEmailRepetido(erro)) return { tipo: "existente", email }; // clique duplo
    throw erro;
  }
  return { tipo: "senha", email, senha };
}

/** RN44: invalida a senha anterior (a sessão aberta cai pela marca da senha); status e dados não mudam. */
export async function gerarNovaSenha(solicitante: Solicitante, emailDigitado: string): Promise<ResultadoAcesso> {
  if (solicitante.perfil !== "dono") return { tipo: "negado" };
  const email = normalizarEmail(emailDigitado);
  const senha = gerarSenha();
  return (await trocarSenhaDoUsuario(email, gerarHash(senha))) ? { tipo: "senha", email, senha } : { tipo: "inexistente" };
}

/** Texto pronto para o dono enviar (SPEC-042): só título, endereço, e-mail e senha. */
export function textoDoAcesso(email: string, senha: string, urlEntrar: string): string {
  return ["Seu acesso ao FUP generator", `Endereço: ${urlEntrar}`, `E-mail: ${email}`, `Senha: ${senha}`].join("\n");
}
