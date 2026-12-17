import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ativarUsuario, buscarUsuarioPorEmail, buscarUsuarioPorId } from "./db";
import { conferirHash, marcaDaSenha, normalizarEmail } from "./senha";
import { COOKIE_SESSAO, iguais, lerToken } from "./sessao";

// Acesso por usuário (D16, SPEC-041). O proxy só confere o cookie; aqui a checagem é real, com banco.

export type UsuarioLogado = { id: string; email: string; perfil: "dono" | "coordenador" };

/** Login: confere mesmo sem usuário (tempo constante, não revela se o e-mail existe). RN45: pendente vira ativo. */
export async function autenticar(email: string, senha: string) {
  const u = await buscarUsuarioPorEmail(normalizarEmail(email));
  if (!conferirHash(senha, u?.senha_hash ?? null) || !u) return null;
  if (u.status === "pendente") await ativarUsuario(u.id);
  return u;
}

/** Usuário do cookie, se ele existe e a senha não mudou desde o login (senha trocada → sessão cai). */
export async function usuarioDaSessao(token: string | undefined): Promise<UsuarioLogado | null> {
  const dados = lerToken(token);
  if (!dados) return null;
  const u = await buscarUsuarioPorId(dados.usuario_id);
  if (!u || !iguais(marcaDaSenha(u.senha_hash), dados.marca)) return null;
  return { id: u.id, email: u.email, perfil: u.perfil };
}

async function doCookie() {
  return usuarioDaSessao((await cookies()).get(COOKIE_SESSAO)?.value);
}

/** Chamar em TODA página e ação do servidor (fora /entrar). Sem usuário válido → /entrar. */
export async function verificarUsuario(): Promise<UsuarioLogado> {
  const u = await doCookie();
  if (!u) redirect("/entrar");
  return u;
}

/** Chamar em TODA rota de API. Sem usuário válido → null; a rota responde 401. */
export async function verificarUsuarioApi(): Promise<UsuarioLogado | null> {
  return doCookie();
}
