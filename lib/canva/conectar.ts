// Conexão do Canva no app (SPEC-028, D14): liga o login (oauth.ts), a cifra (cifra.ts) e as regras (conexao.ts)
// ao banco e às variáveis de ambiente. Só roda no servidor.
import {
  apagarConexaoCanva,
  atualizarTokensCanva,
  existeConexaoCanva,
  gravarConexaoCanva,
  gravarSelosCanva,
  lerConexaoCanva,
  lerSelosCanva,
} from "../db";
import { enviarImagem } from "./api";
import { destinoSeguro } from "../sessao";
import { cifrar, decifrar, VARIAVEL_CHAVE } from "./cifra";
import { salvarConexao, tokenDeAcesso, type Repositorio } from "./conexao";
import { montarLogin, renovar, trocarCodigo, type Credenciais } from "./oauth";
import { garantirSelos, type SelosGuardados } from "./selos";

export const COOKIE_LOGIN_CANVA = "canva_login";
export const CAMINHO_RETORNO = "/api/canva/retorno";

const repo: Repositorio = {
  ler: lerConexaoCanva,
  gravarNova: gravarConexaoCanva,
  atualizar: atualizarTokensCanva,
  apagar: apagarConexaoCanva,
};

function obrigatoria(nome: string): string {
  const valor = process.env[nome]?.trim();
  if (!valor) throw new Error(`Falta ${nome} nas variáveis de ambiente (modelo em .env.example).`);
  return valor;
}

const credenciais = (): Credenciais => ({
  clientId: obrigatoria("CANVA_CLIENT_ID"),
  clientSecret: obrigatoria("CANVA_CLIENT_SECRET"),
});
const segredo = () => process.env[VARIAVEL_CHAVE] ?? "";

/** Só para a tela: existe conexão guardada? (não decifra nem chama o Canva). */
export function canvaConectado(): Promise<boolean> {
  return existeConexaoCanva();
}

type EstadoLogin = { verificador: string; estado: string; voltar: string };

/** Início do login: endereço do Canva e o cookie cifrado com os segredos de uso único (PKCE + estado). */
export function iniciarLogin(origem: string, voltar: string): { url: string; cookie: string } {
  const inicio = montarLogin(credenciais().clientId, origem + CAMINHO_RETORNO);
  const estado: EstadoLogin = { verificador: inicio.verificador, estado: inicio.estado, voltar: destinoSeguro(voltar) };
  return { url: inicio.url, cookie: cifrar(JSON.stringify(estado), segredo()) };
}

/** Lê o cookie do login; inválido ou ausente devolve null. */
export function lerEstadoLogin(cookie: string | undefined): EstadoLogin | null {
  if (!cookie) return null;
  try {
    return JSON.parse(decifrar(cookie, segredo())) as EstadoLogin;
  } catch {
    return null;
  }
}

/** Retorno do login: troca o código pelos tokens e grava a conexão cifrada. */
export async function concluirLogin(origem: string, codigo: string, verificador: string): Promise<void> {
  const tokens = await trocarCodigo(credenciais(), codigo, verificador, origem + CAMINHO_RETORNO);
  await salvarConexao(tokens, repo, segredo());
}

/** Token de acesso do Canva para gerar o report (FTE-010/FTE-012); renova sozinho (D14). */
export function tokenDoCanva(): Promise<string> {
  return tokenDeAcesso({ repo, renovar: (r) => renovar(credenciais(), r), segredo: segredo() });
}

/** SPEC-029: selos pedidos já no Canva (envia só os que faltam e guarda em ConexaoCanva.selos). */
export async function selosNoCanva(token: string, arquivos: string[]): Promise<SelosGuardados> {
  return garantirSelos(arquivos, {
    guardados: await lerSelosCanva(),
    enviar: (arquivo, imagem) => enviarImagem(token, arquivo, imagem),
    gravar: gravarSelosCanva,
  });
}
