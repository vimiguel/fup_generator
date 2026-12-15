import { describe, expect, it, vi } from "vitest";
import { cifrar, decifrar } from "./cifra";
import { ErroCanvaDesconectado, salvarConexao, tokenDeAcesso, type ConexaoGuardada, type Repositorio } from "./conexao";
import { ErroTokenRecusado } from "./oauth";

// SPEC-028, critérios [auto]: renovação grava o token novo; renovação recusada derruba a conexão.
const SEGREDO = "chave-de-teste-bem-longa";
const AGORA = new Date("2026-12-15T12:00:00Z");

function repoFalso(inicial: ConexaoGuardada | null) {
  let atual = inicial;
  const repo: Repositorio = {
    ler: async () => atual,
    gravarNova: async (t) => {
      atual = { id: "nova", ...t };
    },
    atualizar: async (id, t) => {
      atual = { id, ...t };
    },
    apagar: async () => {
      atual = null;
    },
  };
  return { repo, atual: () => atual };
}

const guardada = (venceEmMin: number): ConexaoGuardada => ({
  id: "c1",
  token_acesso: cifrar("acesso-antigo", SEGREDO),
  token_renovacao: cifrar("renovacao-antiga", SEGREDO),
  expira_em: new Date(AGORA.getTime() + venceEmMin * 60_000),
});

describe("conexão do Canva (D14)", () => {
  it("guarda os tokens do login cifrados, com a validade", async () => {
    const { repo, atual } = repoFalso(null);
    await salvarConexao({ access_token: "a", refresh_token: "r", expires_in: 3600 }, repo, SEGREDO, AGORA);
    const c = atual()!;
    expect(c.token_acesso).not.toContain("a.");
    expect(decifrar(c.token_acesso, SEGREDO)).toBe("a");
    expect(decifrar(c.token_renovacao, SEGREDO)).toBe("r");
    expect(c.expira_em.toISOString()).toBe("2026-12-15T13:00:00.000Z");
  });

  it("usa o token guardado enquanto está válido, sem renovar", async () => {
    const { repo } = repoFalso(guardada(60));
    const renovar = vi.fn();
    expect(await tokenDeAcesso({ repo, renovar, segredo: SEGREDO, agora: AGORA })).toBe("acesso-antigo");
    expect(renovar).not.toHaveBeenCalled();
  });

  it("perto de vencer, renova e o token de renovação novo substitui o antigo", async () => {
    const { repo, atual } = repoFalso(guardada(2));
    const renovar = vi.fn().mockResolvedValue({ access_token: "acesso-novo", refresh_token: "renovacao-nova", expires_in: 14400 });
    expect(await tokenDeAcesso({ repo, renovar, segredo: SEGREDO, agora: AGORA })).toBe("acesso-novo");
    expect(renovar).toHaveBeenCalledWith("renovacao-antiga");
    expect(decifrar(atual()!.token_renovacao, SEGREDO)).toBe("renovacao-nova");
    expect(decifrar(atual()!.token_acesso, SEGREDO)).toBe("acesso-novo");
  });

  it("renovação recusada pelo Canva: apaga a conexão e pede para conectar de novo", async () => {
    const { repo, atual } = repoFalso(guardada(-10));
    const renovar = vi.fn().mockRejectedValue(new ErroTokenRecusado("Canva recusou o pedido de token (400, invalid_grant)."));
    await expect(tokenDeAcesso({ repo, renovar, segredo: SEGREDO, agora: AGORA })).rejects.toThrow(ErroCanvaDesconectado);
    expect(atual()).toBeNull();
  });

  it("chave trocada: apaga a conexão e pede para conectar de novo", async () => {
    const { repo, atual } = repoFalso(guardada(60));
    await expect(tokenDeAcesso({ repo, renovar: vi.fn(), segredo: "outra-chave-bem-longa", agora: AGORA })).rejects.toThrow(
      ErroCanvaDesconectado,
    );
    expect(atual()).toBeNull();
  });

  it("falha de rede na renovação não apaga a conexão", async () => {
    const { repo, atual } = repoFalso(guardada(-10));
    const renovar = vi.fn().mockRejectedValue(new Error("fetch failed"));
    await expect(tokenDeAcesso({ repo, renovar, segredo: SEGREDO, agora: AGORA })).rejects.toThrow("fetch failed");
    expect(atual()).not.toBeNull();
  });

  it("sem conexão guardada: pede para conectar", async () => {
    const { repo } = repoFalso(null);
    await expect(tokenDeAcesso({ repo, renovar: vi.fn(), segredo: SEGREDO, agora: AGORA })).rejects.toThrow(ErroCanvaDesconectado);
  });
});
