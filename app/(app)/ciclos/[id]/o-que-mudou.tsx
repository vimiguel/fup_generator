"use client";

import { useState } from "react";
import { DestaqueMudou } from "@/components/ui";
import type { BlocoComparacao, ItemMudou } from "@/lib/analise/comparacao";

// SPEC-039: "O que mudou desde a última FUP", no topo da análise. Só no app (RN39).

function Itens({
  itens,
  classe,
  vazio,
}: {
  itens: ItemMudou[];
  classe: string;
  vazio: string;
}) {
  if (itens.length === 0) return <p className="mudou-vazio">{vazio}</p>;
  return (
    <ul className="mudou-itens">
      {itens.map((i, n) => (
        <li key={n} className={`mudou-item ${classe}`}>
          {(i.rotulo || i.entrega) && (
            <span className="mudou-item-topo">
              {i.rotulo && <span className="mudou-rotulo">{i.rotulo}</span>}
              {i.rotulo && i.entrega && " · "}
              {i.entrega && <strong>{i.entrega}</strong>}
            </span>
          )}
          <span>{i.texto}</span>
        </li>
      ))}
    </ul>
  );
}

export function OQueMudou({ bloco }: { bloco: BlocoComparacao }) {
  const [todos, setTodos] = useState(false);
  if (bloco.primeiraFup) {
    return (
      <DestaqueMudou>
        <p className="mudou-resumo">
          Primeira FUP deste projeto: sem comparação.
        </p>
      </DestaqueMudou>
    );
  }
  const atencao = todos
    ? [...bloco.atencao, ...bloco.atencaoMais]
    : bloco.atencao;
  return (
    <DestaqueMudou>
      <p className="mudou-cabecalho">
        {bloco.dataAnterior
          ? `Comparado com a FUP de ${bloco.dataAnterior}`
          : "Comparado com a FUP anterior"}{" "}
        · não vai para o report
      </p>
      {bloco.semTexto ? null : (
        <>
          {bloco.resumo && <p className="mudou-resumo">{bloco.resumo}</p>}
          <h4 className="mudou-titulo mudou-titulo-atencao">
            Pontos de atenção ({bloco.atencao.length + bloco.atencaoMais.length}
            )
          </h4>
          <Itens
            itens={atencao}
            classe="mudou-atencao"
            vazio="Nenhum ponto de atenção."
          />
          {bloco.atencaoMais.length > 0 && (
            <button
              type="button"
              className="link-voltar mudou-ver-todos"
              onClick={() => setTodos(!todos)}
            >
              {todos ? "Ver menos" : `Ver todos (+${bloco.atencaoMais.length})`}
            </button>
          )}
          <div className="mudou-colunas">
            <div>
              <h4 className="mudou-titulo mudou-titulo-avanco">
                Avanços ({bloco.avancos.length})
              </h4>
              <Itens
                itens={bloco.avancos}
                classe="mudou-avanco"
                vazio="Nenhum avanço desde a última FUP."
              />
            </div>
            <div>
              <h4 className="mudou-titulo">
                Novidades ({bloco.novidades.length})
              </h4>
              <Itens
                itens={bloco.novidades}
                classe="mudou-novidade"
                vazio="Nenhuma entrega ou épico novo."
              />
            </div>
          </div>
        </>
      )}
      {bloco.jaComunicadas.length > 0 && (
        <>
          {/* SPEC-044, RN46 */}
          <h4 className="mudou-titulo">
            Já comunicadas como entregues, fora desta FUP (
            {bloco.jaComunicadas.length})
          </h4>
          <ul className="mudou-itens">
            {bloco.jaComunicadas.map((nome, n) => (
              <li key={n} className="mudou-item">
                {nome}
              </li>
            ))}
          </ul>
        </>
      )}
    </DestaqueMudou>
  );
}
