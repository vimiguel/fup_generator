// SPEC-029: transforma cada imagem de lib/canva/selos/ em código (lib/canva/selos-imagens.ts), para os selos irem
// junto com o app em produção sem depender de arquivos soltos. Cor nova: pôr <valor>.png na pasta e rodar
// `npm run selos:gerar`. O nome do arquivo é o valor sem acento, em minúsculas e com hífens (ex.: em-homologacao.png).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const PASTA = "lib/canva/selos";
const SAIDA = "lib/canva/selos-imagens.ts";

const arquivos = readdirSync(PASTA).filter((f) => f.endsWith(".png")).sort();
if (!arquivos.includes("vazio.png")) throw new Error(`Falta ${PASTA}/vazio.png (selo de valor vazio ou sem cor).`);
const linhas = arquivos.map((f) => `  "${f}": "${readFileSync(`${PASTA}/${f}`).toString("base64")}",`);
writeFileSync(
  SAIDA,
  [
    "// Gerado por `npm run selos:gerar` a partir de lib/canva/selos/ (SPEC-029). Não edite à mão.",
    "/** Imagem PNG (base64) de cada selo, pelo nome do arquivo. */",
    "export const IMAGENS_SELOS: Record<string, string> = {",
    ...linhas,
    "};",
    "",
  ].join("\n"),
);
console.log(`${arquivos.length} selos gravados em ${SAIDA}: ${arquivos.join(", ")}`);
