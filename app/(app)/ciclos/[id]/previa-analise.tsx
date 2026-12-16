import { NAO_VAI, type ItemPrevia, type Previa } from "@/lib/analise/previa";
import type { BlocoRevisao } from "@/lib/analise/revisao";
import { RevisaoAnalise } from "./revisao-analise";

// SPEC-024: a análise gravada no formato do report. Em cima, o que é só para conferência;
// embaixo, o que vai para o report, cada texto com o destino no modelo do Canva.

function Destino({ destino, nota }: { destino: string | null; nota?: string }) {
  if (nota) return <span className="etiqueta-destino etiqueta-sem-linha">{nota}</span>;
  return destino ? <span className="etiqueta-destino">→ {destino}</span> : null;
}

function Texto({ item }: { item: ItemPrevia }) {
  return item.vazio ? <span className="texto-vazio">Vazio no Notion</span> : <span className="texto-quebra">{item.texto}</span>;
}

function Bloco({ titulo, itens }: { titulo: string; itens: ItemPrevia[] }) {
  return (
    <div className="bloco-report">
      <h4>{titulo}</h4>
      <ul className="itens-report">
        {itens.map((i) => (
          <li key={i.rotulo}>
            <Destino destino={i.destino} nota={i.nota} />
            <Texto item={i} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function pct(v: number) {
  return `${Math.max(0, Math.min(1, v)) * 100}%`;
}

export function PreviaAnalise({ previa, meses, revisao }: { previa: Previa; meses: string[]; revisao?: BlocoRevisao | null }) {
  const { conferencia, roadmap } = previa;
  const total = conferencia.alertas.length + conferencia.vazios.length + conferencia.semCor.length + conferencia.nomesLongos.length + conferencia.epicosFora.length;
  return (
    <div className="previa">
      {previa.formatoAntigo && (
        <p className="aviso-trimestre">Análise em formato antigo (sem roadmap e alertas). Gere de novo para ver tudo.</p>
      )}

      <section className="conferencia" aria-label="Só para conferência">
        <h3>Para conferir antes de aprovar</h3>
        <p className="etiqueta-nao-vai">{NAO_VAI}</p>
        {total === 0 ? (
          <p className="texto-apoio">Nenhum alerta e nada vazio no Notion.</p>
        ) : (
          <>
            {conferencia.alertas.length > 0 && (
              <>
                <p className="rotulo-secao">Alertas ({conferencia.alertas.length})</p>
                <ul>
                  {conferencia.alertas.map((a, i) => (
                    <li key={i}>
                      {a.entrega && <strong>{a.entrega}: </strong>}
                      {a.texto}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {conferencia.vazios.length > 0 && (
              <>
                <p className="rotulo-secao">Veio vazio do Notion ({conferencia.vazios.length})</p>
                <ul>
                  {conferencia.vazios.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </>
            )}
            {/* SPEC-032: a linha do tempo mostra até 10 épicos (RN32); os demais ficam fora do report. */}
            {conferencia.epicosFora.length > 0 && (
              <p className="aviso-trimestre">
                Épicos fora da linha do tempo (mais de 10): {conferencia.epicosFora.join(", ")}.
              </p>
            )}
            {/* SPEC-031: nome maior que a coluna quebra a linha do quadro; o analista encurta no Notion. */}
            {conferencia.nomesLongos.map((n) => (
              <p key={n} className="aviso-trimestre">
                Nome de entrega longo demais para o quadro (mais de 90 caracteres): {n}. Encurte no Notion.
              </p>
            ))}
            {/* SPEC-029: valor sem selo sai com o selo vazio no Canva. */}
            {conferencia.semCor.map((v) => (
              <p key={v} className="aviso-trimestre">
                Sem cor no Canva: {v}
              </p>
            ))}
          </>
        )}
      </section>

      {revisao && <RevisaoAnalise revisao={revisao} />}

      <section className="report" aria-label="Vai para o report">
        <h3>Vai para o report</h3>
        <p className="texto-apoio texto-pequeno">Cada texto mostra o campo do modelo do Canva onde vai cair.</p>

        <Bloco titulo="Cabeçalho" itens={previa.cabecalho} />

        {roadmap && (
          <div className="bloco-report">
            <h4>Roadmap</h4>
            <Destino destino={roadmap.destino} />
            <div className="roadmap" role="img" aria-label="Roadmap do trimestre">
              <div className="roadmap-meses">
                {meses.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
              {roadmap.barras.map((b) => (
                <div key={b.epico} className="roadmap-linha">
                  <div className="roadmap-barra" style={{ left: pct(b.posicao_inicio), width: pct(b.posicao_fim - b.posicao_inicio) }}>
                    {b.epico}
                  </div>
                </div>
              ))}
              {roadmap.hoje !== null && <div className="roadmap-hoje" style={{ left: pct(roadmap.hoje) }} title="Hoje" />}
            </div>
            {roadmap.barras.length === 0 && <span className="texto-vazio">Nenhum épico com prazo completo</span>}
            {roadmap.sem_prazo.length > 0 && (
              <p className="texto-apoio texto-pequeno">Fora das barras (prazo incompleto): {roadmap.sem_prazo.join(", ")}</p>
            )}
          </div>
        )}

        <div className="bloco-report">
          <h4>Quadro de entregas</h4>
          {previa.entregas.length === 0 ? (
            <span className="texto-vazio">Nenhuma entrega</span>
          ) : (
            <div className="tabela-caixa">
              <table className="tabela tabela-report">
                <thead>
                  <tr>
                    <th>Linha</th>
                    {previa.entregas[0].colunas.map((c) => (
                      <th key={c.nome}>{c.nome}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previa.entregas.map((e, i) => (
                    <tr key={i}>
                      <td>
                        <Destino destino={e.destino} nota={e.nota} />
                      </td>
                      {e.colunas.map((c) => (
                        <td key={c.nome}>{c.vazio ? <span className="texto-vazio">Vazio</span> : c.texto}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Bloco titulo="Destaques" itens={previa.destaques} />
        <Bloco titulo="Outras entregas" itens={previa.outras_entregas} />
        <Bloco titulo="Próximos passos" itens={previa.proximos_passos} />
        <Bloco titulo="Backlog" itens={previa.backlog} />
        <Bloco titulo="Links" itens={previa.links} />
      </section>
    </div>
  );
}
