/** "2026-12-15" → "15/12/2026". */
export function dataBr(iso: string) {
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}
