"use client";

import { useActionState } from "react";
import { Botao, BotaoLink, Campo, MensagemErro } from "@/components/ui";
import {
  ANOS,
  TRIMESTRES,
  VALORES_VAZIOS,
  type CampoTrimestre,
  type EstadoTrimestre,
  type ValoresTrimestre,
} from "@/lib/trimestres/validar";

const LINKS: { campo: CampoTrimestre; rotulo: string }[] = [
  { campo: "link_pagina", rotulo: "Link da página do trimestre no Notion" },
  { campo: "link_stakeholders", rotulo: "Link da tabela de Stakeholders" },
  { campo: "link_roadmap", rotulo: "Link da tabela de Roadmap" },
  { campo: "link_evolucoes", rotulo: "Link da tabela de Evoluções" },
];

// Formulário de Trimestre do projeto (SPEC-013): ano, trimestre e os 4 links do Notion (RN13, RN14).
// Ao salvar, a aplicação confere o Notion (SPEC-014).
export function FormularioTrimestre({
  salvar,
  voltar,
  valoresIniciais = VALORES_VAZIOS,
}: {
  salvar: (estado: EstadoTrimestre, formulario: FormData) => Promise<EstadoTrimestre>;
  voltar: string;
  valoresIniciais?: ValoresTrimestre;
}) {
  const [estado, acao, salvando] = useActionState<EstadoTrimestre, FormData>(salvar, {
    valores: valoresIniciais,
    erros: {},
    tentativa: 0,
  });

  const props = (campo: CampoTrimestre) => {
    const erro = estado.erros[campo];
    return {
      id: campo,
      name: campo,
      defaultValue: estado.valores[campo],
      "aria-invalid": erro ? true : undefined,
      "aria-describedby": erro ? `${campo}-erro` : undefined,
    };
  };
  const erro = (campo: CampoTrimestre, rotulo: string) =>
    estado.erros[campo] ? `${rotulo}: ${estado.erros[campo]}` : undefined;

  // key: recria o formulário a cada tentativa para manter o que foi digitado.
  return (
    <form key={estado.tentativa} action={acao} noValidate className="formulario">
      {estado.erros.geral && <MensagemErro>{estado.erros.geral}</MensagemErro>}
      <div className="campos-lado-a-lado">
        <Campo id="ano" rotulo="Ano" erro={erro("ano", "Ano")}>
          <select {...props("ano")}>
            <option value="">Escolha</option>
            {ANOS.map((ano) => (
              <option key={ano} value={ano}>
                {ano}
              </option>
            ))}
          </select>
        </Campo>
        <Campo id="trimestre" rotulo="Trimestre" erro={erro("trimestre", "Trimestre")}>
          <select {...props("trimestre")}>
            <option value="">Escolha</option>
            {TRIMESTRES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Campo>
      </div>
      {LINKS.map(({ campo, rotulo }) => (
        <Campo key={campo} id={campo} rotulo={rotulo} erro={erro(campo, rotulo)}>
          <input type="url" {...props(campo)} />
        </Campo>
      ))}
      <div className="formulario-acoes">
        <Botao type="submit" disabled={salvando}>
          {salvando ? "Conferindo o Notion…" : "Salvar"}
        </Botao>
        <BotaoLink href={voltar} variante="secundario">
          Cancelar
        </BotaoLink>
      </div>
    </form>
  );
}
