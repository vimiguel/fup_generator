"use client";

import { useActionState } from "react";
import { Botao, BotaoLink, Campo, MensagemErro } from "@/components/ui";
import type { CampoFormulario, EstadoFormulario, ValoresFormulario } from "@/lib/projetos/validar";

const CAMPOS: { campo: CampoFormulario; rotulo: string; tipo: "texto" | "area" | "link" }[] = [
  { campo: "nome", rotulo: "Nome", tipo: "texto" },
  { campo: "descricao", rotulo: "Descrição", tipo: "area" },
  { campo: "analista_responsavel", rotulo: "Analista responsável", tipo: "texto" },
  { campo: "link_pagina", rotulo: "Link da página do projeto no Notion", tipo: "link" },
  { campo: "link_stakeholders", rotulo: "Link do banco de Stakeholders", tipo: "link" },
  { campo: "link_roadmap", rotulo: "Link do banco de Roadmap", tipo: "link" },
];

const VAZIO: ValoresFormulario = {
  nome: "",
  descricao: "",
  analista_responsavel: "",
  link_pagina: "",
  link_stakeholders: "",
  link_roadmap: "",
};

// Formulário de Projeto, usado no cadastro (SPEC-007) e na edição (SPEC-008), no padrão da SPEC-011.
export function FormularioProjeto({
  salvar,
  valoresIniciais = VAZIO,
}: {
  salvar: (estado: EstadoFormulario, formulario: FormData) => Promise<EstadoFormulario>;
  valoresIniciais?: ValoresFormulario;
}) {
  const [estado, acao, salvando] = useActionState<EstadoFormulario, FormData>(salvar, {
    valores: valoresIniciais,
    erros: {},
    tentativa: 0,
  });

  // key: recria o formulário a cada tentativa para manter o que foi digitado.
  return (
    <form key={estado.tentativa} action={acao} noValidate className="formulario">
      {estado.erros.geral && <MensagemErro>{estado.erros.geral}</MensagemErro>}
      {CAMPOS.map(({ campo, rotulo, tipo }) => {
        const erro = estado.erros[campo];
        const props = {
          id: campo,
          name: campo,
          defaultValue: estado.valores[campo],
          "aria-invalid": erro ? true : undefined,
          "aria-describedby": erro ? `${campo}-erro` : undefined,
        };
        return (
          <Campo key={campo} id={campo} rotulo={rotulo} erro={erro ? `${rotulo}: ${erro}` : undefined}>
            {tipo === "area" ? <textarea rows={4} {...props} /> : <input type={tipo === "link" ? "url" : "text"} {...props} />}
          </Campo>
        );
      })}
      <div className="formulario-acoes">
        <Botao type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar"}
        </Botao>
        <BotaoLink href="/projetos" variante="secundario">
          Cancelar
        </BotaoLink>
      </div>
    </form>
  );
}
