"use client";

import { useActionState } from "react";
import { Botao, BotaoLink, Campo, MensagemErro } from "@/components/ui";
import type { CampoFormulario, EstadoFormulario, ValoresFormulario } from "@/lib/projetos/validar";

// SPEC-013: os links do Notion saíram do Projeto e ficam em cada Trimestre (RN13).
const CAMPOS: { campo: CampoFormulario; rotulo: string; tipo: "texto" | "area" }[] = [
  { campo: "nome", rotulo: "Nome", tipo: "texto" },
  { campo: "descricao", rotulo: "Descrição", tipo: "area" },
  { campo: "analista_responsavel", rotulo: "Analista responsável", tipo: "texto" },
];

const VAZIO: ValoresFormulario = { nome: "", descricao: "", analista_responsavel: "" };

// Formulário de Projeto, usado no cadastro (SPEC-007) e na edição (SPEC-008), no padrão da SPEC-011.
// somenteLeitura: projeto em ciclo de FUP aberto (RN30, SPEC-017).
export function FormularioProjeto({
  salvar,
  valoresIniciais = VAZIO,
  somenteLeitura = false,
}: {
  salvar: (estado: EstadoFormulario, formulario: FormData) => Promise<EstadoFormulario>;
  valoresIniciais?: ValoresFormulario;
  somenteLeitura?: boolean;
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
          readOnly: somenteLeitura,
          "aria-invalid": erro ? true : undefined,
          "aria-describedby": erro ? `${campo}-erro` : undefined,
        };
        return (
          <Campo key={campo} id={campo} rotulo={rotulo} erro={erro ? `${rotulo}: ${erro}` : undefined}>
            {tipo === "area" ? <textarea rows={4} {...props} /> : <input type="text" {...props} />}
          </Campo>
        );
      })}
      <div className="formulario-acoes">
        {!somenteLeitura && (
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </Botao>
        )}
        <BotaoLink href="/projetos" variante="secundario">
          {somenteLeitura ? "Voltar" : "Cancelar"}
        </BotaoLink>
      </div>
    </form>
  );
}
