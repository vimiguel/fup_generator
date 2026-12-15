// Sessão do Canva e selos para os scripts locais de prova (SPEC-005, reaproveitado na SPEC-027).
// CANVA_REFRESH_TOKEN é gravada no .env.local pelo próprio script (vale uma vez; é trocada a cada execução).
import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { enviarImagem } from "../../lib/canva/api.ts";
import { login, renovar, type Tokens } from "../../lib/canva/oauth.ts";
import { IMAGENS_SELOS } from "../../lib/canva/selos-imagens.ts";

export const ENV = ".env.local";
const PASTA = "scripts/prova-canva";
const CACHE_SELOS = `${PASTA}/.selos-cache.json`;

export function obrigatoria(nome: string): string {
  const valor = process.env[nome]?.trim();
  if (!valor) throw new Error(`Falta ${nome} no ${ENV} (modelo em .env.example).`);
  return valor;
}

/** Grava o refresh token novo no .env.local sem imprimi-lo. */
export function salvarRefreshToken(token: string) {
  const linhas = existsSync(ENV) ? readFileSync(ENV, "utf8").split("\n") : [];
  const nova = `CANVA_REFRESH_TOKEN=${token}`;
  const i = linhas.findIndex((l) => l.startsWith("CANVA_REFRESH_TOKEN="));
  if (i >= 0) linhas[i] = nova;
  else linhas.push(nova);
  writeFileSync(ENV, linhas.join("\n").replace(/\n*$/, "\n"), { mode: 0o600 });
}

export async function obterTokens(credenciais: { clientId: string; clientSecret: string }): Promise<Tokens> {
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
export async function enviarSelos(token: string, arquivos: string[]): Promise<Record<string, string>> {
  const cache: Record<string, string> = existsSync(CACHE_SELOS) ? JSON.parse(readFileSync(CACHE_SELOS, "utf8")) : {};
  for (const arquivo of arquivos) {
    if (cache[arquivo]) continue;
    // SPEC-029: as imagens ficam em lib/canva/selos/ (geradas em selos-imagens.ts).
    const imagem = IMAGENS_SELOS[arquivo];
    if (!imagem) throw new Error(`Selo não cadastrado: lib/canva/selos/${arquivo}.`);
    console.log(`Enviando selo ${arquivo} ao Canva...`);
    cache[arquivo] = await enviarImagem(token, arquivo, Buffer.from(imagem, "base64"));
    writeFileSync(CACHE_SELOS, JSON.stringify(cache, null, 2));
  }
  return cache;
}

