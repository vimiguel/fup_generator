"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Botao, Campo, MensagemErro, Tabela } from "@/components/ui";
import { criarAcessoAcao, gerarNovaSenhaAcao, type RespostaAcesso } from "./acoes";

type Usuario = { email: string; dono: boolean; ativo: boolean; criado_em: string };
type Quadro = { email: string; senha: string; texto: string };

const MENSAGEM: Record<string, string> = {
  invalido: "E-mail inválido",
  negado: "Só o dono pode liberar acessos.",
  inexistente: "Este e-mail não está cadastrado.",
};

const dataBr = (iso: string) => iso.split("-").reverse().join("/");

// Página de acessos (SPEC-042): gerar senha, quadro com "Copiar acesso", lista e nova senha com confirmação.
export function TelaAcessos({ usuarios }: { usuarios: Usuario[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [existente, setExistente] = useState<string | null>(null);
  const [quadro, setQuadro] = useState<Quadro | null>(null);
  const [alvo, setAlvo] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [pendente, iniciar] = useTransition();
  const confirmacao = useRef<HTMLDialogElement>(null);
  const textoRef = useRef<HTMLTextAreaElement>(null);

  function tratar(r: RespostaAcesso) {
    setErro(null);
    setExistente(null);
    if (r.tipo === "senha") {
      setQuadro({ email: r.email, senha: r.senha, texto: r.texto });
      setCopiado(false);
      setEmail("");
      router.refresh();
    } else if (r.tipo === "existente") setExistente(r.email);
    else setErro(MENSAGEM[r.tipo]);
  }

  function gerar(e: React.FormEvent) {
    e.preventDefault();
    if (pendente) return;
    iniciar(async () => tratar(await criarAcessoAcao(email)));
  }

  function pedirNovaSenha(emailAlvo: string) {
    setAlvo(emailAlvo);
    confirmacao.current?.showModal();
  }

  function confirmarNovaSenha() {
    const emailAlvo = alvo;
    confirmacao.current?.close();
    if (!emailAlvo) return;
    iniciar(async () => tratar(await gerarNovaSenhaAcao(emailAlvo)));
  }

  async function copiar() {
    if (!quadro) return;
    try {
      await navigator.clipboard.writeText(quadro.texto);
      setCopiado(true);
    } catch {
      // Alternativa quando a área de transferência falha: seleciona o texto e usa o comando antigo.
      textoRef.current?.select();
      setCopiado(document.execCommand("copy"));
    }
  }

  return (
    <div className="acessos">
      <form className="cartao acessos-gerar" onSubmit={gerar}>
        <Campo id="email" rotulo="E-mail">
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="off"
            aria-invalid={erro ? true : undefined}
          />
        </Campo>
        <Botao type="submit" disabled={pendente}>
          {pendente ? "Gerando…" : "Gerar senha"}
        </Botao>
        {erro && <MensagemErro>{erro}</MensagemErro>}
        {existente && (
          <div className="acessos-existente">
            <MensagemErro>Este e-mail já está cadastrado</MensagemErro>
            <Botao type="button" variante="secundario" className="botao-pequeno" onClick={() => pedirNovaSenha(existente)}>
              Gerar nova senha
            </Botao>
          </div>
        )}
      </form>

      {quadro && (
        <section className="cartao quadro-senha" aria-label="Senha gerada">
          <p className="quadro-senha-aviso">Copie agora: ela não será mostrada de novo.</p>
          <dl className="quadro-senha-dados">
            <dt>E-mail</dt>
            <dd>{quadro.email}</dd>
            <dt>Senha</dt>
            <dd className="quadro-senha-valor">{quadro.senha}</dd>
          </dl>
          <Campo id="texto-acesso" rotulo="Texto para enviar">
            <textarea id="texto-acesso" ref={textoRef} readOnly rows={4} value={quadro.texto} />
          </Campo>
          <div className="formulario-acoes">
            <Botao type="button" onClick={copiar}>
              {copiado ? "Copiado" : "Copiar acesso"}
            </Botao>
            <Botao type="button" variante="secundario" onClick={() => setQuadro(null)}>
              Fechar
            </Botao>
          </div>
        </section>
      )}

      <Tabela>
        <thead>
          <tr>
            <th>E-mail</th>
            <th>Status</th>
            <th>Criado em</th>
            <th className="acoes">Ações</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.email}>
              <td data-rotulo="E-mail">
                {u.email}
                {u.dono && <span className="acessos-dono"> (dono)</span>}
              </td>
              <td data-rotulo="Status">
                <span className={`selo ${u.ativo ? "selo-aprovada" : "selo-revisar"}`}>{u.ativo ? "Ativo" : "Pendente"}</span>
              </td>
              <td data-rotulo="Criado em">{dataBr(u.criado_em)}</td>
              <td className="acoes">
                <Botao type="button" variante="secundario" className="botao-pequeno" disabled={pendente} onClick={() => pedirNovaSenha(u.email)}>
                  Gerar nova senha
                </Botao>
              </td>
            </tr>
          ))}
        </tbody>
      </Tabela>

      <dialog ref={confirmacao} className="dialogo" aria-labelledby="titulo-nova-senha" onClose={() => setAlvo(null)}>
        <h2 id="titulo-nova-senha">Gerar nova senha?</h2>
        <p>
          <strong>{alvo}</strong>
        </p>
        <p>A senha atual deixará de funcionar e a pessoa será desconectada. Projetos, ciclos e análises não mudam.</p>
        <div className="formulario-acoes">
          <Botao type="button" variante="secundario" onClick={() => confirmacao.current?.close()} autoFocus>
            Cancelar
          </Botao>
          <Botao type="button" variante="destrutivo" onClick={confirmarNovaSenha}>
            Gerar nova senha
          </Botao>
        </div>
      </dialog>
    </div>
  );
}
