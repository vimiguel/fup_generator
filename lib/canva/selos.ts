// Selos de cor no Canva (SPEC-029, D14): cada imagem é enviada uma vez à conta conectada e reaproveitada.
// A referência (asset_id) fica em ConexaoCanva.selos, por arquivo do selo (valor normalizado, ex.: "critica.png").
import { IMAGENS_SELOS } from "./selos-imagens.ts";

/** Arquivo do selo → asset_id na conta do Canva conectada. */
export type SelosGuardados = Record<string, string>;

/**
 * Garante que cada selo pedido existe no Canva: envia só os que faltam, um por vez (limite de chamadas do Canva),
 * e grava a referência depois de cada envio. Devolve arquivo → asset_id de todos os pedidos.
 */
export async function garantirSelos(
  arquivos: string[],
  deps: {
    guardados: SelosGuardados;
    enviar: (arquivo: string, imagem: Buffer) => Promise<string>;
    gravar: (selos: SelosGuardados) => Promise<void>;
  },
): Promise<SelosGuardados> {
  const selos: SelosGuardados = { ...deps.guardados };
  for (const arquivo of new Set(arquivos)) {
    if (selos[arquivo]) continue;
    const imagem = IMAGENS_SELOS[arquivo];
    if (!imagem) throw new Error(`Selo ${arquivo} não está cadastrado em lib/canva/selos/.`);
    selos[arquivo] = await deps.enviar(arquivo, Buffer.from(imagem, "base64"));
    await deps.gravar(selos);
  }
  return selos;
}
