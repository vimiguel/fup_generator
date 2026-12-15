// SPEC-031: gera a página de um projeto no modelo FUP v2 a partir do conteúdo v2 da Análise (JSON).
// Uso: npm run pagina:projeto -- <caminho do JSON do conteúdo> [número de entregas, para testar layouts menores]
import { existsSync, readFileSync } from "node:fs";
import type { ConteudoAnaliseV2 } from "../../lib/analise/conteudo.ts";
import { nomesLongos, selosNecessarios, valoresSemSelo } from "../../lib/canva/campos.ts";
import { montarPaginaDoProjeto, paraModelo } from "../../lib/canva/pagina.ts";
import { ENV, enviarSelos, obrigatoria, obterTokens, salvarRefreshToken } from "../prova-canva/sessao.ts";

async function main() {
  const [arquivo, limite] = process.argv.slice(2);
  if (!arquivo) throw new Error("Informe o caminho do JSON do conteúdo da Análise.");
  if (existsSync(ENV)) process.loadEnvFile(ENV);
  const analise = JSON.parse(readFileSync(arquivo, "utf8")) as ConteudoAnaliseV2;
  if (limite) analise.entregas = analise.entregas.slice(0, Number(limite));
  const conteudo = paraModelo(analise);
  for (const v of valoresSemSelo(conteudo.entregas)) console.log(`Aviso: sem cor no Canva: ${v}.`);
  for (const n of nomesLongos(conteudo.entregas.map((e) => e.entrega))) console.log(`Aviso: nome de entrega longo: ${n}.`);

  const tokens = await obterTokens({ clientId: obrigatoria("CANVA_CLIENT_ID"), clientSecret: obrigatoria("CANVA_CLIENT_SECRET") });
  salvarRefreshToken(tokens.refresh_token);
  const selos = await enviarSelos(tokens.access_token, [...new Set(Object.values(selosNecessarios(conteudo)))]);
  const pagina = await montarPaginaDoProjeto(analise, {
    token: tokens.access_token,
    modeloDesignId: obrigatoria("CANVA_MODELO_DESIGN_ID"),
    selos,
  });
  console.log(`\nPágina do projeto (${conteudo.entregas.length} entregas): ${pagina.url}`);
}

main().catch((erro: Error) => {
  console.error(`\nErro: ${erro.message}`);
  process.exit(1);
});
