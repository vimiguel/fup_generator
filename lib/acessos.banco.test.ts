import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { autenticar, usuarioDaSessao } from "./acesso";
import { criarAcesso, emailValido, gerarNovaSenha, textoDoAcesso } from "./acessos";
import { db, listarUsuarios } from "./db";
import { criarToken } from "./sessao";

// Critérios [auto] da SPEC-042 com banco (testar:completo). E-mails fictícios, apagados no fim.
const PREFIXO = `spec042-${Date.now()}`;
const email = (nome: string) => `${PREFIXO}-${nome}@teste.invalid`;
const DONO = { perfil: "dono" as const };
const COORDENADOR = { perfil: "coordenador" as const };

describe("página de acessos (SPEC-042)", () => {
  beforeAll(() => vi.stubEnv("SESSAO_SEGREDO", "segredo-de-teste"));
  afterAll(async () => {
    vi.unstubAllEnvs();
    await db.usuario.deleteMany({ where: { email: { startsWith: PREFIXO } } });
    await db.$disconnect();
  });

  it("coordenador é recusado ao criar acesso e ao gerar nova senha", async () => {
    expect(await criarAcesso(COORDENADOR, email("recusado"))).toEqual({ tipo: "negado" });
    expect(await gerarNovaSenha(COORDENADOR, email("recusado"))).toEqual({ tipo: "negado" });
    expect(await db.usuario.count({ where: { email: email("recusado") } })).toBe(0);
  });

  it("e-mail novo: coordenador pendente e a senha só na resposta", async () => {
    const r = await criarAcesso(DONO, `  ${email("novo").toUpperCase()} `);
    expect(r.tipo).toBe("senha");
    if (r.tipo !== "senha") return;
    expect(r.email).toBe(email("novo"));
    const u = await db.usuario.findUniqueOrThrow({ where: { email: email("novo") } });
    expect(u).toMatchObject({ perfil: "coordenador", status: "pendente" });
    expect(u.senha_hash).not.toContain(r.senha);
    expect((await autenticar(email("novo"), r.senha))?.id).toBe(u.id);
    const lista = await listarUsuarios();
    expect(JSON.stringify(lista)).not.toContain("senha_hash");
  });

  it("e-mail inválido: nada criado", async () => {
    expect(await criarAcesso(DONO, "sem-arroba")).toEqual({ tipo: "invalido" });
    expect(emailValido(`${"a".repeat(250)}@x.com`)).toBe(false);
  });

  it("e-mail já cadastrado (com maiúsculas): avisa e nada muda", async () => {
    await criarAcesso(DONO, email("repetido"));
    const antes = await db.usuario.findUniqueOrThrow({ where: { email: email("repetido") } });
    expect(await criarAcesso(DONO, email("repetido").toUpperCase())).toEqual({ tipo: "existente", email: email("repetido") });
    expect((await db.usuario.findUniqueOrThrow({ where: { email: email("repetido") } })).senha_hash).toBe(antes.senha_hash);
  });

  it("clique duplo: um único usuário", async () => {
    const [a, b] = await Promise.all([criarAcesso(DONO, email("duplo")), criarAcesso(DONO, email("duplo"))]);
    expect([a.tipo, b.tipo].sort()).toEqual(["existente", "senha"]);
    expect(await db.usuario.count({ where: { email: email("duplo") } })).toBe(1);
  });

  it("nova senha: antiga recusada, nova aceita, sessão cai e status não muda", async () => {
    const criado = await criarAcesso(DONO, email("troca"));
    if (criado.tipo !== "senha") throw new Error("não criou");
    const u = (await autenticar(email("troca"), criado.senha))!; // vira ativo
    const sessao = criarToken(u.id, u.senha_hash);
    const nova = await gerarNovaSenha(DONO, email("troca"));
    if (nova.tipo !== "senha") throw new Error("não trocou");
    expect(await autenticar(email("troca"), criado.senha)).toBeNull();
    expect(await autenticar(email("troca"), nova.senha)).not.toBeNull();
    expect(await usuarioDaSessao(sessao)).toBeNull();
    expect((await db.usuario.findUniqueOrThrow({ where: { email: email("troca") } })).status).toBe("ativo");
  });

  it("nova senha de quem é pendente continua pendente", async () => {
    await criarAcesso(DONO, email("pendente"));
    await gerarNovaSenha(DONO, email("pendente"));
    expect((await db.usuario.findUniqueOrThrow({ where: { email: email("pendente") } })).status).toBe("pendente");
  });

  it("texto do acesso: título, endereço, e-mail e senha, sem aviso", () => {
    expect(textoDoAcesso("a@b.com", "abc", "https://fup-generator.vercel.app/entrar")).toBe(
      "Seu acesso ao FUP generator\nEndereço: https://fup-generator.vercel.app/entrar\nE-mail: a@b.com\nSenha: abc",
    );
  });
});
