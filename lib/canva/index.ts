// Módulo canva (D2): recebe o conteúdo da análise e devolve o link do design.
// O restante da aplicação não conhece o Canva.
import { criarDesign, lerDataset } from "./api.ts";
import { montarTextos, selosNecessarios, validarCampos, type ConteudoAnalise, type ValorCampo } from "./campos.ts";

export type { ConteudoAnalise } from "./campos.ts";

export type OpcoesCanva = {
  token: string;
  modeloDesignId: string;
  /** asset_id de cada selo já enviado ao Canva, por arquivo (ex.: "alta.png"). */
  selos: Record<string, string>;
};

export async function gerarReport(conteudo: ConteudoAnalise, opcoes: OpcoesCanva): Promise<string> {
  const dados: Record<string, ValorCampo> = montarTextos(conteudo);
  for (const [campo, arquivo] of Object.entries(selosNecessarios(conteudo))) {
    const assetId = opcoes.selos[arquivo];
    if (!assetId) throw new Error(`Selo ${arquivo} não foi enviado ao Canva (campo ${campo}).`);
    dados[campo] = { type: "image", asset_id: assetId };
  }
  // Divergência entre JSON e modelo para tudo, listando os nomes (SPEC-005, fluxo 2).
  validarCampos(dados, await lerDataset(opcoes.token, opcoes.modeloDesignId));
  const titulo = `FUP · ${conteudo.cabecalho.projeto || "sem projeto"} · ${conteudo.cabecalho.atualizado_em || ""}`.trim();
  const design = await criarDesign(opcoes.token, opcoes.modeloDesignId, titulo.slice(0, 255), dados);
  return design.url;
}
