import type { NextRequest } from "next/server";

// SPEC-028: endereço público do app, como o navegador o vê (o retorno do login do Canva precisa ser idêntico ao
// cadastrado no Canva Developers). Em desenvolvimento o Next troca 127.0.0.1 por localhost em nextUrl;
// o cabeçalho Host (ou X-Forwarded-Host, atrás de proxy) guarda o endereço real.
export function origemPublica(request: NextRequest): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const protocolo = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return `${protocolo}://${host}`;
}
