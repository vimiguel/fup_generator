"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESSAO, criarToken, destinoSeguro, senhaConfere, VALIDADE_SEGUNDOS } from "@/lib/sessao";

// Senha única (D8, SPEC-004). Vai por POST: nunca aparece na URL nem em log.
export async function entrar(formulario: FormData) {
  const senha = process.env.APP_PASSWORD;
  const digitada = String(formulario.get("senha") ?? "");
  const destino = destinoSeguro(String(formulario.get("de") ?? "/"));

  if (!(await senhaConfere(digitada, senha))) {
    redirect(`/entrar?erro=1&de=${encodeURIComponent(destino)}`);
  }

  (await cookies()).set(COOKIE_SESSAO, await criarToken(senha!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: VALIDADE_SEGUNDOS,
  });
  redirect(destino);
}
