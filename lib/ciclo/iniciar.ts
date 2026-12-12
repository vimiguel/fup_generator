// Iniciar um Ciclo de FUP com os projetos escolhidos (SPEC-015, D7, RN19). Tudo conferido no servidor.
import { criarCicloComProjetos } from "../db";
import { dataValida, temTrimestreDaData, trimestreDaData } from "./trimestre-da-data";

export const ERRO_DATA = "Informe uma data de referência válida.";
export const ERRO_SEM_PROJETO = "Marque ao menos um projeto para iniciar o ciclo.";
export const ERRO_PROJETO_SUMIU = "Um dos projetos marcados não existe mais. Atualize a tela e tente de novo.";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function mensagemSemTrimestre(nomes: string[], rotulo: string): string {
  return `Sem trimestre cadastrado para ${rotulo}: ${nomes.join(", ")}. Cadastre o trimestre na tela do projeto ou desmarque.`;
}

export type ResultadoIniciar = { ok: true; id: string; projetos: number } | { ok: false; erro: string };

export async function iniciarCiclo(dataReferencia: string, projetoIds: string[]): Promise<ResultadoIniciar> {
  if (!dataValida(dataReferencia)) return { ok: false, erro: ERRO_DATA };
  // D7: o projeto aparece uma vez em cada ciclo.
  const ids = [...new Set(projetoIds.filter(Boolean))];
  if (ids.length === 0) return { ok: false, erro: ERRO_SEM_PROJETO };
  if (ids.some((id) => !UUID.test(id))) return { ok: false, erro: ERRO_PROJETO_SUMIU };

  const alvo = trimestreDaData(dataReferencia)!;
  const rotulo = `${alvo.ano} ${alvo.trimestre}`;
  const r = await criarCicloComProjetos(dataReferencia, ids, (projetos) => {
    if (projetos.length !== ids.length) return ERRO_PROJETO_SUMIU;
    // RN19: projeto sem o trimestre da data não pode entrar no ciclo.
    const semTrimestre = projetos.filter((p) => !temTrimestreDaData(p.trimestres, dataReferencia)).map((p) => p.nome);
    return semTrimestre.length > 0 ? mensagemSemTrimestre(semTrimestre, rotulo) : null;
  });
  return r.ok ? { ok: true, id: r.id, projetos: ids.length } : r;
}
