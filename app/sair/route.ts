import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO } from "@/lib/sessao";

// Sair (SPEC-004): apaga o crachá de sessão e volta para /entrar.
export function POST(request: NextRequest) {
  const resposta = NextResponse.redirect(new URL("/entrar", request.url), 303);
  resposta.cookies.delete(COOKIE_SESSAO);
  return resposta;
}
