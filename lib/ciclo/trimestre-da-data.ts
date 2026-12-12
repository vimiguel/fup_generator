// RN19: o Ciclo de FUP usa, de cada Projeto, o Trimestre que contém a data de referência do ciclo.
import type { Trimestre } from "../generated/prisma/enums";

const DATA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Confere uma data "AAAA-MM-DD" que existe no calendário. */
export function dataValida(iso: string): boolean {
  const m = DATA_ISO.exec(iso);
  if (!m) return false;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

/** Ano e trimestre da data (jan–mar = Q1, abr–jun = Q2, jul–set = Q3, out–dez = Q4). */
export function trimestreDaData(iso: string): { ano: number; trimestre: Trimestre } | null {
  if (!dataValida(iso)) return null;
  const [ano, mes] = iso.split("-").map(Number);
  return { ano, trimestre: `Q${Math.ceil(mes / 3)}` as Trimestre };
}

/** RN19: o projeto tem o trimestre da data? */
export function temTrimestreDaData(trimestres: { ano: number; trimestre: string }[], iso: string): boolean {
  const alvo = trimestreDaData(iso);
  return !!alvo && trimestres.some((t) => t.ano === alvo.ano && t.trimestre === alvo.trimestre);
}
