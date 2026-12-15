// Conexão do Canva guardada no banco (D14, SPEC-028). Regras sem banco nem rede: o "repositório" e a renovação
// chegam de fora (no app, por lib/canva/conectar.ts; nos testes, falsos).
import { cifrar, decifrar, ErroCifra } from "./cifra.ts";
import { ErroTokenRecusado, type Tokens } from "./oauth.ts";

export type ConexaoGuardada = { id: string; token_acesso: string; token_renovacao: string; expira_em: Date };
export type TokensCifrados = Omit<ConexaoGuardada, "id">;

export type Repositorio = {
  ler(): Promise<ConexaoGuardada | null>;
  gravarNova(tokens: TokensCifrados): Promise<void>;
  atualizar(id: string, tokens: TokensCifrados): Promise<void>;
  apagar(): Promise<void>;
};

/** O Canva não está conectado (nunca foi, ou a conexão caiu): a tela mostra "Conectar Canva". */
export class ErroCanvaDesconectado extends Error {
  constructor(motivo = "O Canva não está conectado. Use \"Conectar Canva\" na tela do ciclo.") {
    super(motivo);
  }
}

// Renova um pouco antes de vencer, para o token não expirar no meio de uma geração.
const MARGEM_MS = 5 * 60 * 1000;

function cifrarTokens(tokens: Tokens, segredo: string, agora: Date): TokensCifrados {
  return {
    token_acesso: cifrar(tokens.access_token, segredo),
    token_renovacao: cifrar(tokens.refresh_token, segredo),
    expira_em: new Date(agora.getTime() + tokens.expires_in * 1000),
  };
}

/** Grava a conexão nova do login (substitui a anterior: no máximo uma, D14). */
export async function salvarConexao(tokens: Tokens, repo: Repositorio, segredo: string, agora = new Date()): Promise<void> {
  await repo.gravarNova(cifrarTokens(tokens, segredo, agora));
}

/**
 * Token de acesso pronto para usar. Perto de vencer, renova e grava o par novo: o token de renovação vale
 * uma vez só e o novo sempre substitui o anterior (D14). Renovação recusada ou chave trocada: a conexão é
 * apagada e o erro pede para conectar de novo. Falha de rede não apaga nada.
 */
export async function tokenDeAcesso(deps: {
  repo: Repositorio;
  renovar: (refreshToken: string) => Promise<Tokens>;
  segredo: string;
  agora?: Date;
}): Promise<string> {
  const agora = deps.agora ?? new Date();
  const conexao = await deps.repo.ler();
  if (!conexao) throw new ErroCanvaDesconectado();
  try {
    if (conexao.expira_em.getTime() - agora.getTime() > MARGEM_MS) return decifrar(conexao.token_acesso, deps.segredo);
    const novos = await deps.renovar(decifrar(conexao.token_renovacao, deps.segredo));
    await deps.repo.atualizar(conexao.id, cifrarTokens(novos, deps.segredo, agora));
    return novos.access_token;
  } catch (erro) {
    if (erro instanceof ErroTokenRecusado || erro instanceof ErroCifra) {
      await deps.repo.apagar();
      throw new ErroCanvaDesconectado(`A conexão com o Canva caiu (${erro.message}). Conecte de novo.`);
    }
    throw erro;
  }
}
