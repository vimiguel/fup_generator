// Componentes do padrão visual (SPEC-010). A aparência vem só das classes de app/padrao.css.
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variante = "primario" | "secundario" | "destrutivo" | "contorno-destrutivo";

export function Botao({ variante = "primario", className, ...props }: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={juntar("botao", `botao-${variante}`, className)} {...props} />;
}

export function BotaoLink({ variante = "primario", className, ...props }: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={juntar("botao", `botao-${variante}`, className)} {...props} />;
}

export type Status = "nao-gerada" | "notion-lido" | "revisar" | "gerando" | "aprovada" | "ciclo-aberto" | "ciclo-finalizado";

const ROTULO_STATUS: Record<Status, string> = {
  "nao-gerada": "Análise não gerada",
  "notion-lido": "Notion lido, aguardando a geração",
  revisar: "Para revisar",
  gerando: "Gerando…",
  aprovada: "Aprovada",
  "ciclo-aberto": "Ciclo aberto",
  "ciclo-finalizado": "Ciclo finalizado",
};

export function Selo({ status, children }: { status: Status; children?: ReactNode }) {
  return <span className={`selo selo-${status}`}>{children ?? ROTULO_STATUS[status]}</span>;
}

export function Campo({
  id,
  rotulo,
  erro,
  children,
}: {
  id: string;
  rotulo: string;
  erro?: string;
  children: ReactNode;
}) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {erro && (
        <p id={`${id}-erro`} className="mensagem-erro">
          {erro}
        </p>
      )}
    </div>
  );
}

export function MensagemErro({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mensagem-erro">
      {children}
    </p>
  );
}

export function MensagemSucesso({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mensagem-sucesso">
      {children}
    </p>
  );
}

export function Cartao({ className, ...props }: ComponentProps<"div">) {
  return <div className={juntar("cartao", className)} {...props} />;
}

export function ItemLista({ ativo, className, ...props }: ComponentProps<"div"> & { ativo?: boolean }) {
  return <div className={juntar("item-lista", className)} aria-current={ativo ? "true" : undefined} {...props} />;
}

export function Tabela({ children }: { children: ReactNode }) {
  return (
    <div className="tabela-caixa">
      <table className="tabela">{children}</table>
    </div>
  );
}

export function CabecalhoPagina({ titulo, subtitulo, acao }: { titulo: string; subtitulo?: string; acao?: ReactNode }) {
  return (
    <header className="cabecalho">
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      {acao}
    </header>
  );
}

export function DestaqueMudou({ titulo = "O que mudou desde a última FUP", children }: { titulo?: string; children: ReactNode }) {
  return (
    <section className="destaque">
      <div className="destaque-titulo">{titulo}</div>
      {children}
    </section>
  );
}

function juntar(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
