// Período da análise (SPEC-019, RN03, D6): da aprovação da última análise aprovada do projeto até hoje;
// sem análise aprovada, de segunda-feira da semana até hoje. Datas no horário de Brasília.
import type { Periodo } from "../notion/pacote";

/** "AAAA-MM-DD" do instante no horário de Brasília. */
export function dataBrasilia(instante: Date): string {
  return instante.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

/** Segunda-feira da semana da data "AAAA-MM-DD". */
export function segundaDaSemana(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function periodoDaAnalise(ultimaAprovadaEm: Date | null, agora: Date = new Date()): Periodo {
  const fim = dataBrasilia(agora);
  const inicio = ultimaAprovadaEm ? dataBrasilia(ultimaAprovadaEm) : segundaDaSemana(fim);
  return { inicio: inicio > fim ? fim : inicio, fim };
}
