// Chama a geração de um projeto (SPEC-023) e acompanha as etapas que a rota manda, linha a linha.
export const ERRO_TEMPO = "A geração passou do tempo limite. Gere de novo.";

export type Andamento = { rodando: boolean; etapa?: string; erro?: string };

export async function gerarProjeto(
  cicloId: string,
  projetoId: string,
  lerSeFaltar: boolean,
  aoMudar: (a: Andamento) => void,
): Promise<boolean> {
  aoMudar({ rodando: true, etapa: lerSeFaltar ? "Preparando" : "Montando os dados" });
  try {
    const resposta = await fetch(`/api/ciclos/${cicloId}/projetos/${projetoId}/gerar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lerSeFaltar }),
    });
    if (!resposta.ok || !resposta.body) {
      aoMudar({ rodando: false, erro: resposta.status === 504 ? ERRO_TEMPO : "A geração não pôde começar. Gere de novo." });
      return false;
    }
    const leitor = resposta.body.getReader();
    const decodificar = new TextDecoder();
    let resto = "";
    for (;;) {
      const { value, done } = await leitor.read();
      if (done) break;
      resto += decodificar.decode(value, { stream: true });
      const linhas = resto.split("\n");
      resto = linhas.pop() ?? "";
      for (const linha of linhas.filter(Boolean)) {
        const m = JSON.parse(linha) as { nome?: string; fim?: "ok" | "erro"; erro?: string };
        if (m.fim === "ok") {
          aoMudar({ rodando: false });
          return true;
        }
        if (m.fim === "erro") {
          aoMudar({ rodando: false, erro: m.erro });
          return false;
        }
        if (m.nome) aoMudar({ rodando: true, etapa: m.nome });
      }
    }
    // A resposta terminou sem "fim": a requisição foi cortada pelo tempo máximo (D11).
    aoMudar({ rodando: false, erro: ERRO_TEMPO });
    return false;
  } catch {
    aoMudar({ rodando: false, erro: ERRO_TEMPO });
    return false;
  }
}
