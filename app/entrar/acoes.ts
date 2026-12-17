"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { autenticar } from "@/lib/acesso";
import { acessoConfigurado, COOKIE_SESSAO, criarToken, destinoSeguro, VALIDADE_SEGUNDOS } from "@/lib/sessao";

// Login por e-mail (D16, SPEC-041). Vai por POST: a senha nunca aparece na URL nem em log.
export async function entrar(formulario: FormData) {
  const destino = destinoSeguro(String(formulario.get("de") ?? "/"));
  if (!acessoConfigurado()) redirect(`/entrar?de=${encodeURIComponent(destino)}`);

  const usuario = await autenticar(String(formulario.get("email") ?? ""), String(formulario.get("senha") ?? ""));
  // Mesma mensagem para e-mail inexistente e senha errada; nenhum cookie é criado.
  if (!usuario) redirect(`/entrar?erro=1&de=${encodeURIComponent(destino)}`);

  (await cookies()).set(COOKIE_SESSAO, criarToken(usuario.id, usuario.senha_hash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: VALIDADE_SEGUNDOS,
  });
  redirect(destino);
}
