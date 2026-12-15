// Prova de conceito do Canva (SPEC-005). Uso: npm run prova:canva
// Lê scripts/fup-exemplo.json, cria um design a partir do modelo e imprime o link.
// Variáveis em .env.local: CANVA_CLIENT_ID, CANVA_CLIENT_SECRET, CANVA_MODELO_DESIGN_ID.
// CANVA_REFRESH_TOKEN é gravada pelo próprio script (vale uma vez; é trocada a cada execução).
import { existsSync, readFileSync } from "node:fs";
import { selosNecessarios, type ConteudoAnalise } from "../../lib/canva/campos.ts";
import { gerarReport } from "../../lib/canva/index.ts";
import { ENV, enviarSelos, obrigatoria, obterTokens, salvarRefreshToken } from "./sessao.ts";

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
