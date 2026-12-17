import { verificarUsuarioApi } from "@/lib/acesso";
import { NextResponse, type NextRequest } from "next/server";
import { origemPublica } from "../origem";
import { COOKIE_LOGIN_CANVA, concluirLogin, lerEstadoLogin } from "@/lib/canva/conectar";

// SPEC-028: retorno do login do Canva. Confere o estado (PKCE), troca o código pelos tokens e grava a conexão
// cifrada (D14). Nunca mostra nem registra tokens. Cancelado ou inválido: volta ao ciclo com aviso, sem gravar.
export async function GET(request: NextRequest) {
  if (!(await verificarUsuarioApi())) return Response.json({ erro: "Não autorizado" }, { status: 401 });
  const login = lerEstadoLogin(request.cookies.get(COOKIE_LOGIN_CANVA)?.value);
  const voltar = (resultado: string) => {
    const destino = new URL(login?.voltar ?? "/ciclos", origemPublica(request));
    destino.searchParams.set("canva", resultado);
    const resposta = NextResponse.redirect(destino);
    resposta.cookies.delete({ name: COOKIE_LOGIN_CANVA, path: "/api/canva" });
    return resposta;
  };

  const p = request.nextUrl.searchParams;
  if (!login) return voltar("erro");
  if (p.get("error")) return voltar("cancelado");
  const codigo = p.get("code");
  if (!codigo || p.get("state") !== login.estado) return voltar("erro");

  try {
    await concluirLogin(origemPublica(request), codigo, login.verificador);
    return voltar("conectado");
  } catch (erro) {
    console.error(`Retorno do login do Canva: ${(erro as Error).message}`);
    return voltar("erro");
  }
}
