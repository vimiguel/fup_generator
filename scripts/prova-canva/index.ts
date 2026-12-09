// Prova de conceito do Canva (SPEC-005). Uso: npm run prova:canva
// Lê scripts/fup-exemplo.json, cria um design a partir do modelo e imprime o link.
// Variáveis em .env.local: CANVA_CLIENT_ID, CANVA_CLIENT_SECRET, CANVA_MODELO_DESIGN_ID.
// CANVA_REFRESH_TOKEN é gravada pelo próprio script (vale uma vez; é trocada a cada execução).
import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { enviarImagem } from "../../lib/canva/api.ts";
import { selosNecessarios, type ConteudoAnalise } from "../../lib/canva/campos.ts";
import { gerarReport } from "../../lib/canva/index.ts";
import { login, renovar, type Tokens } from "../../lib/canva/oauth.ts";

const ENV = ".env.local";
const PASTA = "scripts/prova-canva";
const CACHE_SELOS = `${PASTA}/.selos-cache.json`;

function obrigatoria(nome: string): string {
  const valor = process.env[nome]?.trim();
  if (!valor) throw new Error(`Falta ${nome} no ${ENV} (modelo em .env.example).`);
  return valor;
}

/** Grava o refresh token novo no .env.local sem imprimi-lo. */
function salvarRefreshToken(token: string) {
  const linhas = existsSync(ENV) ? readFileSync(ENV, "utf8").split("\n") : [];
  const nova = `CANVA_REFRESH_TOKEN=${token}`;
  const i = linhas.findIndex((l) => l.startsWith("CANVA_REFRESH_TOKEN="));
  if (i >= 0) linhas[i] = nova;
  else linhas.push(nova);
  writeFileSync(ENV, linhas.join("\n").replace(/\n*$/, "\n"), { mode: 0o600 });
}

async function obterTokens(credenciais: { clientId: string; clientSecret: string }): Promise<Tokens> {
  const refresh = process.env.CANVA_REFRESH_TOKEN?.trim();
  if (refresh) {
    try {
      return await renovar(credenciais, refresh);
    } catch (erro) {
      console.log(`Sessão do Canva expirada (${(erro as Error).message}); abrindo login de novo.`);
    }
  }
  console.log("Abrindo o login do Canva no navegador...");
  return login(credenciais, (url) => execFile("open", [url]));
}

/** Envia ao Canva cada selo ainda não enviado (cache local) e devolve arquivo → asset_id. */
async function enviarSelos(token: string, arquivos: string[]): Promise<Record<string, string>> {
  const cache: Record<string, string> = existsSync(CACHE_SELOS) ? JSON.parse(readFileSync(CACHE_SELOS, "utf8")) : {};
  for (const arquivo of arquivos) {
    if (cache[arquivo]) continue;
    const caminho = `${PASTA}/selos/${arquivo}`;
    if (!existsSync(caminho)) throw new Error(`Selo não encontrado: ${caminho}.`);
    console.log(`Enviando selo ${arquivo} ao Canva...`);
    cache[arquivo] = await enviarImagem(token, arquivo, readFileSync(caminho));
    writeFileSync(CACHE_SELOS, JSON.stringify(cache, null, 2));
  }
  return cache;
}

async function main() {
  if (existsSync(ENV)) process.loadEnvFile(ENV);
  const credenciais = { clientId: obrigatoria("CANVA_CLIENT_ID"), clientSecret: obrigatoria("CANVA_CLIENT_SECRET") };
  const modeloDesignId = obrigatoria("CANVA_MODELO_DESIGN_ID");
  const conteudo = JSON.parse(readFileSync("scripts/fup-exemplo.json", "utf8")) as ConteudoAnalise;

  const tokens = await obterTokens(credenciais);
  salvarRefreshToken(tokens.refresh_token);

  const selos = await enviarSelos(tokens.access_token, [...new Set(Object.values(selosNecessarios(conteudo)))]);
  console.log("Criando o design a partir do modelo...");
  const link = await gerarReport(conteudo, { token: tokens.access_token, modeloDesignId, selos });
  console.log(`\nDesign gerado: ${link}`);
}

main().catch((erro: Error) => {
  console.error(`\nErro: ${erro.message}`);
  process.exit(1);
});
