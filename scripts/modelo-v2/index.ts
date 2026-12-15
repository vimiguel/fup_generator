// SPEC-030: monta o modelo FUP v2 no Canva a partir de uma CÓPIA do modelo atual (CANVA_MODELO_DESIGN_ID não muda).
// Pela edição do Canva: 10 barras de épico, faixa do pino de hoje, quadro com 10 linhas e blocos de baixo reposicionados.
// A edição pelo servidor não marca campos de preenchimento: o script lista os campos que o PMO marca à mão no Canva.
// Uso: npm run modelo:v2
import { existsSync } from "node:fs";
import { lerDataset } from "../../lib/canva/api.ts";
import { camposEsperados } from "../../lib/canva/campos.ts";
import { SessaoEdicao, type ElementoPagina, type OperacaoEdicao } from "../../lib/canva/edicao.ts";
import { MAX_EPICOS_POR_PAGINA } from "../../lib/canva/linha-do-tempo.ts";
import {
  AREA_BARRAS,
  BLOCOS,
  COLUNAS_QUADRO,
  conferirGeometria,
  FAIXA_HOJE,
  QUADRO,
  topoDaBarra,
  topoDaLinha,
} from "../../lib/canva/modelo-v2.ts";
import { ENV, enviarSelos, obrigatoria, obterTokens, salvarRefreshToken } from "../prova-canva/sessao.ts";

const TITULO = "FUP template v2";
const COR_BARRA = "#e6fff4";
const COR_SEPARADOR = "#9e9e9e";
const RETANGULO = { path: "M0 0H64V64H0Z", view_box_width: 64, view_box_height: 64 };
const SEPARADOR = { path: "M0 3.5H100V4.5H0Z", view_box_width: 100, view_box_height: 8 };
const LINHAS_DO_MODELO_ATUAL = 5;
const EPICOS_DO_MODELO_ATUAL = 7;
const TEXTO_DA_COLUNA = { ENTREGA: "entrega", PRAZO: "prazo", REPLANEJAMENTO: "replanejamento", DATA_ENTREGA: "data entrega" };

type Conteudo = { pages: { id: string; elements: ElementoPagina[] }[] };

const texto = (e: ElementoPagina) => (e.textRegions ?? []).map((r) => r.characters).join("");
const r1 = (n: number) => Math.round(n * 10) / 10;

async function main() {
  const problemas = conferirGeometria();
  if (problemas.length) throw new Error(`Geometria do modelo v2 inválida: ${problemas.join("; ")}.`);
  if (existsSync(ENV)) process.loadEnvFile(ENV);
  const tokens = await obterTokens({ clientId: obrigatoria("CANVA_CLIENT_ID"), clientSecret: obrigatoria("CANVA_CLIENT_SECRET") });
  salvarRefreshToken(tokens.refresh_token);
  const token = tokens.access_token;
  const { "vazio.png": seloVazio } = await enviarSelos(token, ["vazio.png"]);

  const sessao = new SessaoEdicao(token);
  await sessao.iniciar();
  const modelo = obrigatoria("CANVA_MODELO_DESIGN_ID");
  const copia = await sessao.copiar(modelo);
  console.log(`Cópia do modelo atual criada (${copia}); montando a v2...`);
  const { transacao, conteudo } = await sessao.abrir(copia, "SPEC-030: montar o modelo FUP v2");
  const pagina = (conteudo as Conteudo).pages[0];
  const P = pagina.id;
  const originais = pagina.elements;
  const aplicar = (ops: OperacaoEdicao[], motivo: string) => sessao.aplicar(transacao, 1, ops, `SPEC-030: ${motivo}`);

  try {
    // 1. Barras existentes (grupos retângulo + texto na área da linha do tempo) e o pino de hoje.
    const barras = originais
      .filter((e) => e.type === "group" && e.children?.length === 2 && e.children.some((c) => c.type === "rect") && e.top < 530)
      .sort((a, b) => a.top - b.top);
    const pino = originais.find((e) => e.type === "group" && e.children?.some((c) => c.type === "line"));
    if (barras.length !== EPICOS_DO_MODELO_ATUAL || !pino) {
      throw new Error(`Modelo atual diferente do esperado: ${barras.length} barras (esperado ${EPICOS_DO_MODELO_ATUAL}), pino ${pino ? "ok" : "não achado"}.`);
    }
    const ops: OperacaoEdicao[] = [{ type: "update_title", title: TITULO }];
    ops.push({ type: "position_element", locator_id: pino.locator_id, top: FAIXA_HOJE.topo, left: pino.left });
    barras.forEach((g, i) => {
      const ret = g.children!.find((c) => c.type === "rect")!;
      const txt = g.children!.find((c) => c.type === "text")!;
      const topo = topoDaBarra(i);
      ops.push({ type: "resize_element", locator_id: ret.locator_id, width: ret.width, height: AREA_BARRAS.alturaLinha });
      ops.push({ type: "position_element", locator_id: ret.locator_id, top: topo, left: ret.left });
      ops.push({ type: "position_element", locator_id: txt.locator_id, top: topo + 3, left: txt.left });
      if (texto(txt).trim() === "") ops.push({ type: "replace_text", locator_id: txt.locator_id, text: `Épico ${i + 1}` });
    });

    // 2. Quadro de entregas (título, linhas 1 a 5 e separadores) desce junto até a posição da v2.
    const seloLinha1 = originais.find((e) => e.fill?.dataFieldLabel === "E1_SELO_PRIORIDADE");
    if (!seloLinha1) throw new Error("Modelo atual sem o campo E1_SELO_PRIORIDADE.");
    const deltaQuadro = topoDaLinha(1) - seloLinha1.top;
    const fimQuadroAtual = seloLinha1.top + LINHAS_DO_MODELO_ATUAL * QUADRO.alturaLinha + 4;
    const quadro = originais.filter((e) => e.top >= QUADRO.titulo - 20 - deltaQuadro && e.top < fimQuadroAtual && e.type !== "group");
    for (const e of quadro) ops.push({ type: "position_element", locator_id: e.locator_id, top: r1(e.top + deltaQuadro), left: e.left });

    // 3. Blocos de baixo: destaques/outras entregas e próximos passos/backlog/links.
    const blocosAtuais = originais.filter((e) => e.top >= fimQuadroAtual);
    const topoDestaques = Math.min(...blocosAtuais.map((e) => e.top));
    const inferioresAtuais = blocosAtuais.filter((e) => e.top > topoDestaques + 150);
    const topoInferiores = Math.min(...inferioresAtuais.map((e) => e.top));
    for (const e of blocosAtuais) {
      const inferior = e.top >= topoInferiores;
      const novoTopo = r1(e.top + (inferior ? BLOCOS.inferiores.topo - topoInferiores : BLOCOS.destaques.topo - topoDestaques));
      ops.push({ type: "position_element", locator_id: e.locator_id, top: novoTopo, left: e.left });
      if (e.type === "shape" && e.height > 100) {
        const fim = inferior ? BLOCOS.inferiores.topo + BLOCOS.inferiores.altura : BLOCOS.destaques.topo + BLOCOS.destaques.altura;
        ops.push({ type: "resize_element", locator_id: e.locator_id, width: e.width, height: r1(fim - novoTopo) });
      }
    }
    await aplicar(ops, "reposicionar barras, quadro e blocos");

    // 4. Linhas 6 a 10: textos, células de selo e separadores.
    const criar: OperacaoEdicao[] = [];
    const linhasNovas: number[] = [];
    for (let n = LINHAS_DO_MODELO_ATUAL + 1; n <= 10; n++) linhasNovas.push(n);
    for (const n of linhasNovas) {
      const topo = topoDaLinha(n);
      for (const [col, nome] of Object.entries(TEXTO_DA_COLUNA)) {
        const c = COLUNAS_QUADRO[col as keyof typeof COLUNAS_QUADRO];
        criar.push({ type: "add_text", page_id: P, text: `E${n} ${nome}`, top: topo + 6, left: c.left, width: c.width });
      }
      for (const col of ["PRIORIDADE", "STATUS"] as const) {
        const c = COLUNAS_QUADRO[col];
        const alt = `${col === "PRIORIDADE" ? "Prioridade" : "Status"} linha ${n}`;
        criar.push({ type: "insert_fill", page_id: P, asset_type: "image", asset_id: seloVazio, alt_text: alt, top: topo, left: c.left, width: c.width, height: QUADRO.alturaLinha });
      }
      criar.push({ type: "insert_shape", page_id: P, top: topo + 20, left: 80, width: 629, height: 8, ...SEPARADOR });
    }
    // 5. Barras 8 a 10 (retângulo + nome), em escada como as do modelo atual.
    const novasBarras: { topo: number; left: number; width: number }[] = [];
    for (let i = EPICOS_DO_MODELO_ATUAL; i < MAX_EPICOS_POR_PAGINA; i++) {
      const base = barras[barras.length - 3 + (i - EPICOS_DO_MODELO_ATUAL)];
      const ret = base.children!.find((c) => c.type === "rect")!;
      const b = { topo: topoDaBarra(i), left: ret.left, width: ret.width };
      novasBarras.push(b);
      criar.push({ type: "insert_shape", page_id: P, top: b.topo, left: b.left, width: b.width, height: AREA_BARRAS.alturaLinha, ...RETANGULO });
      criar.push({ type: "add_text", page_id: P, text: `Épico ${i + 1}`, top: b.topo + 3, left: b.left, width: b.width });
    }
    const idsAntes = new Set(originais.flatMap((e) => [e.id, ...(e.children ?? []).map((c) => c.id)]));
    const depois = await aplicar(criar, "criar linhas 6 a 10 e barras 8 a 10");
    const criados = depois.filter((e) => !idsAntes.has(e.id));
    const perto = (e: ElementoPagina, topo: number, left: number) => Math.abs(e.top - topo) < 1.5 && Math.abs(e.left - left) < 1.5;

    // 6. Acabamento: fonte dos textos novos, cores e agrupamento das barras novas.
    const acabamento: OperacaoEdicao[] = [];
    for (const e of criados) {
      if (e.type === "text") {
        const daBarra = novasBarras.some((b) => perto(e, b.topo + 3, b.left));
        acabamento.push({ type: "format_text", locator_id: e.locator_id, formatting: { font_size: 11, ...(daBarra ? { text_align: "center" as const } : {}) } });
      }
      if (e.type === "shape") {
        const daBarra = novasBarras.some((b) => perto(e, b.topo, b.left));
        acabamento.push({ type: "recolor_element", locator_id: e.locator_id, color: daBarra ? COR_BARRA : COR_SEPARADOR });
      }
    }
    for (const b of novasBarras) {
      const partes = criados.filter((e) => perto(e, b.topo, b.left) || perto(e, b.topo + 3, b.left)).map((e) => e.locator_id);
      if (partes.length !== 2) throw new Error(`Barra nova em ${b.topo}: esperava retângulo e texto, achei ${partes.length} elementos.`);
      acabamento.push({ type: "group_elements", locator_ids: partes });
    }
    await aplicar(acabamento, "fonte, cores e agrupamento");
    await sessao.finalizar(transacao, 1, "commit", "SPEC-030: salvar o modelo FUP v2");
  } catch (erro) {
    await sessao.finalizar(transacao, 1, "cancel", "SPEC-030: descartar a montagem com erro").catch(() => {});
    throw erro;
  }

  // 7. Campos de preenchimento: o que já existe e o que o PMO marca à mão.
  const dataset = await lerDataset(token, copia);
  const faltando = Object.entries(camposEsperados()).filter(([nome, { type }]) => dataset[nome]?.type !== type);
  console.log(`\nModelo FUP v2: https://www.canva.com/design/${copia}/edit`);
  if (faltando.length === 0) {
    console.log("Todos os campos esperados existem no modelo. Confira e, se aprovar, troque CANVA_MODELO_DESIGN_ID por", copia);
    return;
  }
  console.log(`\nMarque no Canva estes ${faltando.length} campos (selecione a caixa > "Conectar dados" / "Preenchimento automático" > nome):`);
  for (const [nome, { type }] of faltando) console.log(`  ${nome}  (${type === "image" ? "imagem: célula de selo" : "texto"})`);
}

main().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exit(1);
});
