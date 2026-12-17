import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, lerToken } from "./lib/sessao";

// Primeira camada (D16, SPEC-041): confere só a assinatura e a validade do cookie, sem banco.
// A checagem real (usuário existe e senha não mudou) é o verificarUsuario() em cada página, ação e rota.
// Falha fechada: sem SESSAO_SEGREDO, ninguém entra.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/entrar") return NextResponse.next();

  if (lerToken(request.cookies.get(COOKIE_SESSAO)?.value)) return NextResponse.next();

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const entrar = new URL("/entrar", request.url);
  entrar.searchParams.set("de", pathname + search);
  return NextResponse.redirect(entrar);
}

// Arquivos estáticos e favicon ficam fora da verificação (SPEC-004, casos de borda).
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
