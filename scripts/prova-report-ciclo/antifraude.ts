// Ampliação da SPEC-027: gera a página de um projeto real a partir do conteúdo v2 da Análise (JSON lido do banco).
// Uso: npm run prova:ciclo:real -- <caminho do JSON do conteúdo>
// Simplificações da prova (o modelo atual é o da SPEC-005): até 5 entregas; selos que ainda não existem
// (Crítica, Em homologação, Parado) saem como "vazio". As barras são ajustadas depois, pela edição do Canva.
import { existsSync, readFileSync } from "node:fs";
import type { ConteudoAnaliseV2 } from "../../lib/analise/conteudo.ts";
import { LINHAS_ENTREGAS, selosNecessarios, type ConteudoAnalise } from "../../lib/canva/campos.ts";
import { gerarReport } from "../../lib/canva/index.ts";
import { ENV, enviarSelos, obrigatoria, obterTokens, salvarRefreshToken } from "../prova-canva/sessao.ts";

const SELOS_EXISTENTES = ["alta.png", "media.png", "baixa.png", "entregue.png", "em-andamento.png", "backlog.png", "vazio.png"];

function paraModeloAtual(c: ConteudoAnaliseV2): ConteudoAnalise {
  return {
    cabecalho: c.cabecalho,
    entregas: c.entregas.slice(0, LINHAS_ENTREGAS),
    destaques: c.destaques.map(({ titulo, descricao }) => ({ titulo, descricao })),
    outras_entregas: c.outras_entregas,
    proximos_passos: c.proximos_passos.map(({ titulo, descricao }) => ({ titulo, descricao })),
    backlog: c.backlog.map((b) => (b.descricao ? `${b.epico}: ${b.descricao}` : b.epico)),
    links: c.links,
  };
}

async function main() {
  const arquivo = process.argv[2];
  if (!arquivo) throw new Error("Informe o caminho do JSON do conteúdo da Análise.");
  if (existsSync(ENV)) process.loadEnvFile(ENV);
  const credenciais = { clientId: obrigatoria("CANVA_CLIENT_ID"), clientSecret: obrigatoria("CANVA_CLIENT_SECRET") };
  const modeloDesignId = obrigatoria("CANVA_MODELO_DESIGN_ID");
  const v2 = JSON.parse(readFileSync(arquivo, "utf8")) as ConteudoAnaliseV2;
  const conteudo = paraModeloAtual(v2);
  if (v2.entregas.length > LINHAS_ENTREGAS) {
    console.log(`Aviso: ${v2.entregas.length} entregas; o modelo atual mostra só ${LINHAS_ENTREGAS}.`);
  }

  const tokens = await obterTokens(credenciais);
  salvarRefreshToken(tokens.refresh_token);
  const selos = await enviarSelos(tokens.access_token, SELOS_EXISTENTES);
  for (const nome of new Set(Object.values(selosNecessarios(conteudo)))) {
    if (!selos[nome]) {
      console.log(`Aviso: selo ${nome} ainda não existe; sai como vazio.`);
      selos[nome] = selos["vazio.png"];
    }
  }

  const link = await gerarReport(conteudo, { token: tokens.access_token, modeloDesignId, selos });
  console.log(`\nDesign gerado: ${link}`);
}

main().catch((erro: Error) => {
  console.error(`\nErro: ${erro.message}`);
  process.exit(1);
});
