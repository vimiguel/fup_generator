"use client";

import { useActionState } from "react";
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

const estiloCampo = { fontSize: 16, padding: "8px 10px", fontFamily: "inherit" } as const;

// Formulário de Projeto, usado no cadastro (SPEC-007) e na edição (SPEC-008).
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
    <form key={estado.tentativa} action={acao} noValidate style={{ display: "grid", gap: 16 }}>
      {estado.erros.geral && (
        <p role="alert" style={{ color: "#b42318", margin: 0 }}>
          {estado.erros.geral}
        </p>
      )}
      {CAMPOS.map(({ campo, rotulo, tipo }) => {
        const erro = estado.erros[campo];
        const props = {
          id: campo,
          name: campo,
          defaultValue: estado.valores[campo],
          "aria-invalid": erro ? true : undefined,
          "aria-describedby": erro ? `${campo}-erro` : undefined,
          style: { ...estiloCampo, borderColor: erro ? "#b42318" : undefined },
        };
        return (
          <div key={campo} style={{ display: "grid", gap: 6 }}>
            <label htmlFor={campo}>{rotulo}</label>
            {tipo === "area" ? (
              <textarea rows={4} {...props} />
            ) : (
              <input type={tipo === "link" ? "url" : "text"} {...props} />
            )}
            {erro && (
              <span id={`${campo}-erro`} style={{ color: "#b42318", fontSize: 14 }}>
                {rotulo}: {erro}
              </span>
            )}
          </div>
        );
      })}
      <button type="submit" disabled={salvando} style={{ fontSize: 16, padding: "10px 12px", justifySelf: "start" }}>
        {salvando ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
