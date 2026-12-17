// Roda no início do build: variável ausente para o deploy com mensagem clara (SPEC-002, caso de borda).
// Nunca imprime valores, só nomes.
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Variáveis obrigatórias para o build. Nova variável obrigatória: acrescente aqui e no .env.example.
export const OBRIGATORIAS = ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "SESSAO_SEGREDO", "DONO_EMAIL", "DONO_SENHA"];

export function variaveisFaltando(env, nomes = OBRIGATORIAS) {
  return nomes.filter((nome) => !env[nome] || !String(env[nome]).trim());
}

export function mensagemDeErro(faltando) {
  return [
    `Faltam variáveis de ambiente: ${faltando.join(", ")}.`,
    "Na Vercel: Settings → Environment Variables (Production usa a branch production do Neon; Preview e Development, a development).",
    "Local: preencha .env.local (modelo em .env.example).",
  ].join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const faltando = variaveisFaltando(process.env);
  if (faltando.length > 0) {
    console.error(mensagemDeErro(faltando));
    process.exit(1);
  }
  console.log("Variáveis de ambiente obrigatórias: ok.");
}
