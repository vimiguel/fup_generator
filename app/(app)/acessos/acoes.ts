"use server";

import { verificarUsuario } from "@/lib/acesso";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { criarAcesso, gerarNovaSenha, textoDoAcesso, type ResultadoAcesso } from "@/lib/acessos";

// Ações da página de acessos (SPEC-042). Só o dono: lib/acessos confere o perfil no servidor (RN44).

export type RespostaAcesso =
  | Exclude<ResultadoAcesso, { tipo: "senha" }>
  | { tipo: "senha"; email: string; senha: string; texto: string };

/** Endereço de entrada como o dono está usando o app (local, preview ou produção, sem configurar domínio). */
async function urlEntrar(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}/entrar`;
}

async function responder(r: ResultadoAcesso): Promise<RespostaAcesso> {
  if (r.tipo !== "senha") return r;
  revalidatePath("/acessos");
  return { ...r, texto: textoDoAcesso(r.email, r.senha, await urlEntrar()) };
}

export async function criarAcessoAcao(email: string): Promise<RespostaAcesso> {
  const usuario = await verificarUsuario();
  return responder(await criarAcesso(usuario, email));
}

export async function gerarNovaSenhaAcao(email: string): Promise<RespostaAcesso> {
  const usuario = await verificarUsuario();
  return responder(await gerarNovaSenha(usuario, email));
}
