// Prova do report do ciclo (SPEC-027). Uso: npm run prova:ciclo
// 1) Gera uma página por projeto com o modelo atual (autofill, SPEC-005).
// 2) Junta as páginas num design só (API "merges" do Canva, em preview).
// A linha do tempo não é aplicada: a API do Canva não move nem redimensiona elementos pelo servidor
// (ver RESULTADO.md). O cálculo das barras fica em lib/canva/linha-do-tempo.ts, coberto por teste.
// Variáveis em .env.local: CANVA_CLIENT_ID, CANVA_CLIENT_SECRET, CANVA_MODELO_DESIGN_ID.
import { existsSync, readFileSync } from "node:fs";
import { juntarDesigns } from "../../lib/canva/api.ts";
import { selosNecessarios, type ConteudoAnalise } from "../../lib/canva/campos.ts";
import { gerarReport } from "../../lib/canva/index.ts";
import { ENV, enviarSelos, obrigatoria, obterTokens, salvarRefreshToken } from "../prova-canva/sessao.ts";

const PASTA = "scripts/prova-report-ciclo";

type Ciclo = { projetos: { projeto: string; entregas: ConteudoAnalise["entregas"] }[] };

async function main() {
  if (existsSync(ENV)) process.loadEnvFile(ENV);
  const credenciais = { clientId: obrigatoria("CANVA_CLIENT_ID"), clientSecret: obrigatoria("CANVA_CLIENT_SECRET") };
  const modeloDesignId = obrigatoria("CANVA_MODELO_DESIGN_ID");
  const base = JSON.parse(readFileSync("scripts/fup-exemplo.json", "utf8")) as ConteudoAnalise;
  const ciclo = JSON.parse(readFileSync(`${PASTA}/ciclo-exemplo.json`, "utf8")) as Ciclo;

  const tokens = await obterTokens(credenciais);
  salvarRefreshToken(tokens.refresh_token);
  const token = tokens.access_token;

  const conteudos = ciclo.projetos.map<ConteudoAnalise>((p) => ({
    ...base,
    cabecalho: { ...base.cabecalho, projeto: p.projeto, atualizado_em: "16/11/2026" },
    entregas: p.entregas,
  }));
  const arquivos = new Set(conteudos.flatMap((c) => Object.values(selosNecessarios(c))));
  const selos = await enviarSelos(token, [...arquivos]);

  const ids: string[] = [];
  for (const conteudo of conteudos) {
    console.log(`Gerando a página de ${conteudo.cabecalho.projeto}...`);
    const link = await gerarReport(conteudo, { token, modeloDesignId, selos });
    const id = link.match(/\/design\/([^/]+)/)?.[1];
    if (!id) throw new Error(`Não achei o id do design no link: ${link}`);
    ids.push(id);
  }

  console.log("Juntando as páginas num design só...");
  const ciclo_design = await juntarDesigns(token, ids, "FUP · ciclo de teste · 16/11/2026 (SPEC-027)");
  console.log(`\nDesign do ciclo: ${ciclo_design.url}`);
  console.log(`Páginas: ${ciclo_design.paginas ?? "não informado"} (esperado: ${ids.length})`);
}

main().catch((erro: Error) => {
  console.error(`\nErro: ${erro.message}`);
  process.exit(1);
});
