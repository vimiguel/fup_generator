"use client";

import { useState, useTransition } from "react";
import { Botao, BotaoLink, CabecalhoPagina, Cartao, MensagemErro } from "@/components/ui";
import { temTrimestreDaData, trimestreDaData } from "@/lib/ciclo/trimestre-da-data";
import { dataBr } from "@/lib/ciclo/datas";
import { iniciarCicloAcao } from "../acoes";

// Novo ciclo (SPEC-012, SPEC-015): data de referência e projetos; RN19 bloqueia projeto sem o trimestre da data.
type Projeto = {
  id: string;
  nome: string;
  descricao: string;
  analista_responsavel: string;
  trimestres: { ano: number; trimestre: string }[];
  ultimo_ciclo: string | null;
};

export function NovoCiclo({ projetos, dataInicial }: { projetos: Projeto[]; dataInicial: string }) {
  const [data, setData] = useState(dataInicial);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [iniciando, comecar] = useTransition();
  const alvo = trimestreDaData(data);
  const rotulo = alvo ? `${alvo.ano} ${alvo.trimestre}` : null;
  // RN19: só entra no ciclo o projeto com o trimestre que contém a data de referência.
  const podeEntrar = (p: Projeto) => temTrimestreDaData(p.trimestres, data);
  const selecionados = projetos.filter((p) => marcados.includes(p.id) && podeEntrar(p));
  const alternar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const iniciar = () =>
    comecar(async () => {
      setErro(null);
      const r = await iniciarCicloAcao(data, selecionados.map((p) => p.id));
      if (r?.erro) setErro(r.erro);
    });

  return (
    <>
      <CabecalhoPagina
        titulo="Novo ciclo"
        subtitulo="Escolha os projetos: para cada um, a aplicação prepara uma análise para você revisar."
      />
      {erro && <MensagemErro>{erro}</MensagemErro>}
      <div className="campo campo-data">
        <label htmlFor="data-referencia">Data de referência da FUP</label>
        <input id="data-referencia" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </div>
      {projetos.length === 0 ? (
        <Cartao className="vazio">
          <h2>Nenhum projeto cadastrado</h2>
          <p className="texto-apoio">Cadastre um projeto antes de abrir um ciclo de FUP.</p>
          <BotaoLink href="/projetos/novo">+ Novo projeto</BotaoLink>
        </Cartao>
      ) : (
        <fieldset className="grade-projetos">
          <legend className="texto-apoio">Projetos do ciclo</legend>
          {projetos.map((p) => {
            const pode = podeEntrar(p);
            return (
              <label key={p.id} className={pode ? "cartao-projeto" : "cartao-projeto cartao-projeto-bloqueado"}>
                <input
                  type="checkbox"
                  checked={pode && marcados.includes(p.id)}
                  disabled={!pode}
                  onChange={() => alternar(p.id)}
                />
                <span>
                  <strong>{p.nome}</strong>
                  <span className="texto-apoio">{p.descricao}</span>
                  <span className="texto-apoio texto-pequeno">
                    Último ciclo: {p.ultimo_ciclo ? dataBr(p.ultimo_ciclo) : "Nenhum"}
                  </span>
                  {!pode && (
                    <span className="texto-pequeno aviso-trimestre">
                      Sem trimestre cadastrado para {rotulo ?? "a data informada"}.{" "}
                      <a href={`/projetos/${p.id}/editar`}>Abrir o projeto</a>
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </fieldset>
      )}
      <div className="rodape-acoes">
        <span className="texto-apoio">{selecionados.length} projetos selecionados</span>
        <BotaoLink href="/ciclos" variante="secundario">
          Cancelar
        </BotaoLink>
        <Botao onClick={iniciar} disabled={selecionados.length === 0 || !alvo || iniciando}>
          {iniciando ? "Iniciando…" : "Iniciar ciclo"}
        </Botao>
      </div>
    </>
  );
}
