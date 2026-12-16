// Ligações reais do report do ciclo (SPEC-034): banco, conexão do Canva, montagem e junção.
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import { juntarDesigns } from "../canva/api";
import { selosNecessarios } from "../canva/campos";
import { canvaConectado, selosNoCanva, tokenDoCanva } from "../canva/conectar";
import { montarPaginaDoProjeto, paraModelo } from "../canva/pagina";
import { buscarCiclo, salvarLinkDoReport } from "../db";
import type { DepsReport } from "./report";

export const depsReport: DepsReport = {
  buscarCiclo,
  conectado: canvaConectado,
  token: tokenDoCanva,
  async montarPagina(conteudo: ConteudoAnaliseV2, token: string) {
    const modeloDesignId = process.env.CANVA_MODELO_DESIGN_ID;
    if (!modeloDesignId) throw new Error("Falta configuração no servidor: CANVA_MODELO_DESIGN_ID.");
    const arquivos = [...new Set(Object.values(selosNecessarios(paraModelo(conteudo))))];
    const selos = await selosNoCanva(token, arquivos);
    return (await montarPaginaDoProjeto(conteudo, { token, modeloDesignId, selos })).id;
  },
  async juntar(token, designIds, titulo) {
    // Só o link permanente, montado pelo id: o link de edição devolvido pelo Canva é temporário e leva credencial.
    const { id } = await juntarDesigns(token, designIds, titulo);
    return `https://www.canva.com/design/${id}/edit`;
  },
  salvarLink: salvarLinkDoReport,
};
