// Aprovar e desfazer a aprovação da Análise no ciclo (SPEC-026). Regras conferidas no servidor (D7, RN11, RN03).
import { aprovarAnaliseNoCiclo, desfazerAprovacaoNoCiclo } from "../db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const ERRO_CICLO_FECHADO = "O ciclo está finalizado: a análise não pode mais mudar.";
export const ERRO_SEM_TEXTO = "Gere a análise antes de aprovar.";
export const ERRO_JA_APROVADA = "A análise deste projeto já está aprovada.";
export const ERRO_NAO_APROVADA = "A análise deste projeto não está aprovada.";

export async function aprovarAnalise(cicloId: string, projetoId: string, agora = new Date()) {
  if (!UUID.test(cicloId) || !UUID.test(projetoId)) return { ok: false as const, erro: ERRO_SEM_TEXTO };
  const r = await aprovarAnaliseNoCiclo(cicloId, projetoId, agora);
  if (r === "aprovada") return { ok: true as const };
  const erro = { "ciclo-fechado": ERRO_CICLO_FECHADO, "sem-texto": ERRO_SEM_TEXTO, "ja-aprovada": ERRO_JA_APROVADA }[r];
  return { ok: false as const, erro };
}

export async function desfazerAprovacao(cicloId: string, projetoId: string) {
  if (!UUID.test(cicloId) || !UUID.test(projetoId)) return { ok: false as const, erro: ERRO_NAO_APROVADA };
  const r = await desfazerAprovacaoNoCiclo(cicloId, projetoId);
  if (r === "desfeita") return { ok: true as const };
  return { ok: false as const, erro: r === "ciclo-fechado" ? ERRO_CICLO_FECHADO : ERRO_NAO_APROVADA };
}
