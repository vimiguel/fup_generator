import { verificarUsuarioApi } from "@/lib/acesso";
import { NextResponse, type NextRequest } from "next/server";
import { origemPublica } from "../origem";
import { COOKIE_LOGIN_CANVA, iniciarLogin } from "@/lib/canva/conectar";
import { destinoSeguro } from "@/lib/sessao";

// SPEC-028: "Conectar Canva" leva ao login do Canva. Fica atrás do login (proxy e verificarUsuarioApi, D16).
// Os segredos de uso único do login (PKCE + estado) vão num cookie cifrado, lido no retorno.
export async function GET(request: NextRequest) {
  if (!(await verificarUsuarioApi())) return Response.json({ erro: "Não autorizado" }, { status: 401 });
  const voltar = destinoSeguro(request.nextUrl.searchParams.get("voltar"));
  try {
    const { url, cookie } = iniciarLogin(origemPublica(request), voltar);
    const resposta = NextResponse.redirect(url);
    resposta.cookies.set(COOKIE_LOGIN_CANVA, cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/canva",
      maxAge: 10 * 60,
    });
    return resposta;
  } catch (erro) {
    // Configuração faltando (ex.: chave de criptografia): volta à tela com aviso, sem detalhes sensíveis.
    console.error(`Conectar Canva: ${(erro as Error).message}`);
    const destino = new URL(voltar, origemPublica(request));
    destino.searchParams.set("canva", "erro-configuracao");
    return NextResponse.redirect(destino);
  }
}
