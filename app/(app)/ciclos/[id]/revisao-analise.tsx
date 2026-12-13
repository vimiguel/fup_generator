import { NAO_VAI } from "@/lib/analise/previa";
import type { BlocoRevisao } from "@/lib/analise/revisao";

// SPEC-025: resultado do agente revisor e da conferência sem LLM. Só para conferência.
export function RevisaoAnalise({ revisao }: { revisao: BlocoRevisao }) {
  if (!revisao.disponivel) {
    return (
      <section className="revisao-agente" aria-label="Revisão">
        <h3>Revisão</h3>
        <p className="aviso-trimestre">{revisao.aviso}</p>
      </section>
    );
  }
  const { conferencia } = revisao;
  return (
    <section className="revisao-agente" aria-label="Revisão">
      <h3>Revisão</h3>
      <p className="etiqueta-nao-vai">{NAO_VAI}</p>
      <p className={revisao.pronta ? "sinal-pronta" : "sinal-nao-pronta"}>
        Pronta para enviar: {revisao.pronta ? "sim" : "não"}
      </p>
      {revisao.motivo && <p className="texto-pequeno">{revisao.motivo}</p>}
      {revisao.resumo && <p>{revisao.resumo}</p>}

      {revisao.grupos.map((g) => (
        <div key={g.criticidade} className="grupo-ajustes">
          <p className={`rotulo-secao criticidade-${g.criticidade}`}>
            Criticidade {g.nome.toLowerCase()} ({g.ajustes.length})
          </p>
          <ul>
            {g.ajustes.map((a, i) => (
              <li key={i}>
                <span className="etiqueta-destino">{a.onde}</span>
                <div>{a.problema}</div>
                <div className="texto-apoio">Sugestão: {a.sugestao}</div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {revisao.jogo_politico.length > 0 && (
        <div>
          <p className="rotulo-secao">O que pode expor a área</p>
          <ul>
            {revisao.jogo_politico.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}
      {revisao.pontos_de_melhoria.length > 0 && (
        <div>
          <p className="rotulo-secao">Pontos de melhoria</p>
          <ul>
            {revisao.pontos_de_melhoria.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}
      {(conferencia.citacoes_sem_fonte.length > 0 || conferencia.secoes_vazias.length > 0) && (
        <div>
          <p className="rotulo-secao">Conferência automática com o Notion</p>
          <ul>
            {conferencia.citacoes_sem_fonte.map((c, i) => (
              <li key={`c${i}`}>
                Citação sem fonte em {c.onde}: “{c.entrega}” não está no Notion
              </li>
            ))}
            {conferencia.secoes_vazias.map((s) => (
              <li key={s}>Seção vazia: {s}</li>
            ))}
          </ul>
        </div>
      )}
      {revisao.custo && <p className="texto-apoio texto-pequeno">{revisao.custo}</p>}
    </section>
  );
}
