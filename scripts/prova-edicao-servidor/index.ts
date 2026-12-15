// Prova da SPEC-028: com o login do nosso app, o servidor da aplicação edita um design no Canva.
// Copia a página de prova do Antifraude (SPEC-027), move e redimensiona a barra do 1º épico, apaga a marca
// de "hoje" e salva. O design original não muda. Resultado registrado na SPEC-028.
// Uso: npm run prova:edicao [-- <id do design a copiar>]
import { existsSync } from "node:fs";
import { SessaoEdicao } from "../../lib/canva/edicao.ts";
import { ENV, obrigatoria, obterTokens, salvarRefreshToken } from "../prova-canva/sessao.ts";

const DESIGN_ANTIFRAUDE = "DAHduokdEtM";
// Elementos da página do Antifraude (iguais na cópia): grupo da barra do 1º épico, o retângulo dela e a marca de hoje.
const BARRA = "PBdHzZBhz8nJ3RCT-LBVTgYZxgsjrHX9T";
const RETANGULO = `${BARRA}-LBrls87qlzKC5r8p`;
const HOJE = "PBdHzZBhz8nJ3RCT-LB8kD7ffG61PPPnK";

async function main() {
  if (existsSync(ENV)) process.loadEnvFile(ENV);
  const credenciais = { clientId: obrigatoria("CANVA_CLIENT_ID"), clientSecret: obrigatoria("CANVA_CLIENT_SECRET") };
  const tokens = await obterTokens(credenciais);
  salvarRefreshToken(tokens.refresh_token);

  const edicao = new SessaoEdicao(tokens.access_token);
  await edicao.iniciar();
  const copia = await edicao.copiar(process.argv[2] ?? DESIGN_ANTIFRAUDE);
  console.log(`Cópia criada: https://www.canva.com/design/${copia}/edit`);

  const motivo = "Prova SPEC-028: mover, redimensionar e apagar elementos pelo servidor";
  const { transacao } = await edicao.abrir(copia, motivo);
  await edicao.aplicar(
    transacao,
    1,
    [
      { type: "position_element", locator_id: BARRA, top: 320.05, left: 160 },
      { type: "resize_element", locator_id: RETANGULO, width: 150, height: 23.16 },
      { type: "delete_element", locator_id: HOJE },
    ],
    motivo,
  );
  await edicao.finalizar(transacao, 1, "commit", motivo);
  console.log("Edição salva: barra do 1º épico movida e redimensionada; marca de hoje apagada.");
}

main().catch((erro: Error) => {
  console.error(`Falhou: ${erro.message}`);
  process.exit(1);
});
