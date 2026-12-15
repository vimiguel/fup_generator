// Login no Canva com OAuth + PKCE (SPEC-005; SPEC-028 para o app).
// SPEC-028 (prova): o mesmo login serve para a API REST (preencher) e para a edição (servidor MCP), desde que
// use o formato anunciado pelo Canva para a edição: parâmetro `resource` e o endereço de token /auth/v1.
// `montarLogin` + `trocarCodigo` servem o app (retorno numa rota); `login` serve os scripts locais (127.0.0.1).
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { URL_MCP } from "./edicao.ts";

const AUTORIZAR = "https://www.canva.com/api/oauth/authorize";
const TOKEN = "https://api.canva.com/auth/v1/oauth/token";
export const PORTA_RETORNO = 3333;
export const URL_RETORNO = `http://127.0.0.1:${PORTA_RETORNO}/oauth/retorno`;
// Permissões com que a prova da SPEC-028 funcionou (preencher, enviar selos e editar). A edição exige profile:read;
// as demais vêm da lista anunciada pelo servidor de edição. Precisam estar marcadas no app do Canva Developers.
export const ESCOPOS = [
  "profile:read",
  "design:meta:read",
  "design:content:read",
  "design:content:write",
  "asset:read",
  "asset:write",
  "folder:read",
  "folder:write",
  "comment:read",
  "comment:write",
  "brandtemplate:meta:read",
  "brandtemplate:content:read",
  "brandtemplate:content:write",
];

export type Tokens = { access_token: string; refresh_token: string; expires_in: number };
export type Credenciais = { clientId: string; clientSecret: string };

/** O Canva recusou o token (código ou renovação inválidos): é preciso conectar de novo. */
export class ErroTokenRecusado extends Error {}

const base64url = (b: Buffer) => b.toString("base64url");

async function pedirToken(c: Credenciais, corpo: Record<string, string>): Promise<Tokens> {
  const resposta = await fetch(TOKEN, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${c.clientId}:${c.clientSecret}`).toString("base64")}`,
    },
    body: new URLSearchParams({ ...corpo, resource: URL_MCP }),
  });
  const texto = await resposta.text();
  // Nunca imprime tokens: em erro, só o status e o código de erro do Canva.
  if (!resposta.ok) {
    let codigo = "";
    try {
      codigo = (JSON.parse(texto) as { error?: string }).error ?? "";
    } catch {}
    const mensagem = `Canva recusou o pedido de token (${resposta.status}${codigo ? `, ${codigo}` : ""}).`;
    throw resposta.status === 400 || resposta.status === 401 ? new ErroTokenRecusado(mensagem) : new Error(mensagem);
  }
  return JSON.parse(texto) as Tokens;
}

/** Troca o refresh token por um novo par (cada refresh token vale uma vez só: guardar sempre o novo). */
export function renovar(c: Credenciais, refreshToken: string): Promise<Tokens> {
  return pedirToken(c, { grant_type: "refresh_token", refresh_token: refreshToken });
}

export type InicioLogin = { url: string; verificador: string; estado: string };

/** Endereço de login do Canva e os segredos de uso único que o retorno precisa conferir (PKCE + estado). */
export function montarLogin(clientId: string, urlRetorno: string): InicioLogin {
  const verificador = base64url(randomBytes(64));
  const desafio = base64url(createHash("sha256").update(verificador).digest());
  const estado = base64url(randomBytes(16));
  const url = new URL(AUTORIZAR);
  url.search = new URLSearchParams({
    code_challenge: desafio,
    code_challenge_method: "s256",
    scope: ESCOPOS.join(" "),
    response_type: "code",
    client_id: clientId,
    state: estado,
    redirect_uri: urlRetorno,
    resource: URL_MCP,
  }).toString();
  return { url: url.toString(), verificador, estado };
}

/** Troca o código recebido no retorno do login pelos tokens. */
export function trocarCodigo(c: Credenciais, codigo: string, verificador: string, urlRetorno: string): Promise<Tokens> {
  return pedirToken(c, {
    grant_type: "authorization_code",
    code: codigo,
    code_verifier: verificador,
    redirect_uri: urlRetorno,
  });
}

/** Login interativo dos scripts locais: abre o navegador e recebe o retorno em 127.0.0.1. */
export async function login(c: Credenciais, abrir: (url: string) => void): Promise<Tokens> {
  const inicio = montarLogin(c.clientId, URL_RETORNO);
  const codigo = await new Promise<string>((resolve, reject) => {
    const servidor = createServer((req, res) => {
      const recebido = new URL(req.url ?? "/", URL_RETORNO);
      if (recebido.pathname !== "/oauth/retorno") {
        res.writeHead(404).end();
        return;
      }
      const erro = recebido.searchParams.get("error");
      const code = recebido.searchParams.get("code");
      const ok = !erro && code && recebido.searchParams.get("state") === inicio.estado;
      res.writeHead(ok ? 200 : 400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(ok ? "Login no Canva concluído. Pode fechar esta aba." : "Login no Canva falhou. Veja o terminal.");
      servidor.close();
      if (ok) resolve(code!);
      else reject(new Error(`Login no Canva falhou: ${erro ?? "estado inválido"}.`));
    });
    servidor.listen(PORTA_RETORNO, "127.0.0.1", () => abrir(inicio.url));
    setTimeout(() => {
      servidor.close();
      reject(new Error("Login no Canva não concluído em 5 min."));
    }, 5 * 60 * 1000).unref();
  });
  return trocarCodigo(c, codigo, inicio.verificador, URL_RETORNO);
}
