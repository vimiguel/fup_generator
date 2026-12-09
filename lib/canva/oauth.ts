// Login no Canva com OAuth + PKCE (SPEC-005). Só para o script local da prova:
// abre o navegador uma vez, recebe o retorno em 127.0.0.1 e troca o código por tokens.
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";

const AUTORIZAR = "https://www.canva.com/api/oauth/authorize";
const TOKEN = "https://api.canva.com/rest/v1/oauth/token";
export const PORTA_RETORNO = 3333;
export const URL_RETORNO = `http://127.0.0.1:${PORTA_RETORNO}/oauth/retorno`;
export const ESCOPOS = ["design:content:read", "design:content:write", "design:meta:read", "asset:read", "asset:write"];

export type Tokens = { access_token: string; refresh_token: string; expires_in: number };
type Credenciais = { clientId: string; clientSecret: string };

const base64url = (b: Buffer) => b.toString("base64url");

async function pedirToken(c: Credenciais, corpo: Record<string, string>): Promise<Tokens> {
  const resposta = await fetch(TOKEN, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${c.clientId}:${c.clientSecret}`).toString("base64")}`,
    },
    body: new URLSearchParams(corpo),
  });
  const texto = await resposta.text();
  // Nunca imprime tokens: em erro, só o status e o código de erro do Canva.
  if (!resposta.ok) {
    let codigo = "";
    try {
      codigo = (JSON.parse(texto) as { error?: string }).error ?? "";
    } catch {}
    throw new Error(`Canva recusou o pedido de token (${resposta.status}${codigo ? `, ${codigo}` : ""}).`);
  }
  return JSON.parse(texto) as Tokens;
}

/** Troca o refresh token por um novo par (cada refresh token vale uma vez só). */
export function renovar(c: Credenciais, refreshToken: string): Promise<Tokens> {
  return pedirToken(c, { grant_type: "refresh_token", refresh_token: refreshToken });
}

/** Login interativo: devolve tokens. `abrir` recebe a URL de login. */
export async function login(c: Credenciais, abrir: (url: string) => void): Promise<Tokens> {
  const verificador = base64url(randomBytes(64));
  const desafio = base64url(createHash("sha256").update(verificador).digest());
  const estado = base64url(randomBytes(16));

  const url = new URL(AUTORIZAR);
  url.search = new URLSearchParams({
    code_challenge: desafio,
    code_challenge_method: "s256",
    scope: ESCOPOS.join(" "),
    response_type: "code",
    client_id: c.clientId,
    state: estado,
    redirect_uri: URL_RETORNO,
  }).toString();

  const codigo = await new Promise<string>((resolve, reject) => {
    const servidor = createServer((req, res) => {
      const recebido = new URL(req.url ?? "/", URL_RETORNO);
      if (recebido.pathname !== "/oauth/retorno") {
        res.writeHead(404).end();
        return;
      }
      const erro = recebido.searchParams.get("error");
      const code = recebido.searchParams.get("code");
      const ok = !erro && code && recebido.searchParams.get("state") === estado;
      res.writeHead(ok ? 200 : 400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(ok ? "Login no Canva concluído. Pode fechar esta aba." : "Login no Canva falhou. Veja o terminal.");
      servidor.close();
      if (ok) resolve(code!);
      else reject(new Error(`Login no Canva falhou: ${erro ?? "estado inválido"}.`));
    });
    servidor.listen(PORTA_RETORNO, "127.0.0.1", () => abrir(url.toString()));
    setTimeout(() => {
      servidor.close();
      reject(new Error("Login no Canva não concluído em 5 min."));
    }, 5 * 60 * 1000).unref();
  });

  return pedirToken(c, {
    grant_type: "authorization_code",
    code: codigo,
    code_verifier: verificador,
    redirect_uri: URL_RETORNO,
  });
}
