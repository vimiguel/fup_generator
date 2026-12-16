// Sequência do report no navegador (SPEC-034): um projeto por vez, na ordem do ciclo, e a junção no fim.
// Para no primeiro erro, sem salvar link; o próximo clique recomeça do zero (FTE-012).
export type ProgressoReport = { rodando: boolean; atual?: { n: number; total: number; nome: string }; prontos: string[]; erro?: string };

type Resposta = { ok: true; valor: string } | { ok: false; erro: string };

export type ChamadasReport = {
  pagina(projetoId: string): Promise<Resposta>;
  juntar(paginas: Record<string, string>): Promise<Resposta>;
};

export async function gerarReportDoCiclo(
  projetos: { id: string; nome: string }[],
  chamadas: ChamadasReport,
  aoMudar: (p: ProgressoReport) => void,
): Promise<string | null> {
  const paginas: Record<string, string> = {};
  const prontos: string[] = [];
  for (const [i, p] of projetos.entries()) {
    aoMudar({ rodando: true, atual: { n: i + 1, total: projetos.length, nome: p.nome }, prontos: [...prontos] });
    const r = await chamadas.pagina(p.id);
    if (!r.ok) {
      aoMudar({ rodando: false, prontos, erro: r.erro });
      return null;
    }
    paginas[p.id] = r.valor;
    prontos.push(p.id);
  }
  aoMudar({ rodando: true, prontos: [...prontos] });
  const r = await chamadas.juntar(paginas);
  if (!r.ok) {
    aoMudar({ rodando: false, prontos, erro: r.erro });
    return null;
  }
  aoMudar({ rodando: false, prontos });
  return r.valor;
}
