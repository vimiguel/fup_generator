# SPEC-004: Proteção por senha única

**Status:** implementada
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** SPEC-001, SPEC-002
**Referências:** D8, Miro: N/A

## 1. Objetivo
Como PMO, quero que todas as telas e rotas exijam uma senha única, para que dados da empresa e botões que gastam tokens não fiquem expostos numa URL pública.

## 2. Escopo
**Inclui:**
- Tela `/entrar` com um campo de senha.
- Verificação central (middleware) cobrindo todas as páginas e rotas de API, em produção e preview.
- Sessão por cookie assinado com chave derivada de `APP_PASSWORD` (sem `SESSION_SECRET` no MVP), `httpOnly`, `secure`, `sameSite=lax`, validade de 7 dias.
- Botão/rota "sair".
- Senhas diferentes em produção e preview: `APP_PASSWORD` cadastrada por ambiente na Vercel, para compartilhar um preview sem expor produção.

**Não inclui:**
- Usuários, perfis, recuperação de senha (v1).

## 3. Regras de negócio
- D8: senha em variável de ambiente (`APP_PASSWORD`); solução descartável na v1.
- Trocar `APP_PASSWORD` derruba todas as sessões.

## 4. Fluxo esperado
1. Usuário abre qualquer URL do app sem sessão → vai para `/entrar`.
2. Digita a senha correta → volta para a URL que tentou abrir.
3. Senha errada → mensagem genérica "Senha incorreta", sem dica.
4. Rota de API sem sessão → responde 401 (não redireciona).

## 5. Dados
- N/A (nada gravado no banco).

## 6. Critérios de aceite
- [x] [auto] Dada uma requisição sem cookie, quando acesso `/`, então sou redirecionado para `/entrar`.
- [x] [auto] Dada uma requisição sem cookie, quando chamo `/api/*`, então recebo 401.
- [x] [auto] Dado um cookie adulterado, quando acesso `/`, então sou redirecionado para `/entrar`.
- [x] Dada a senha correta, quando entro, então acesso a página inicial e continuo logado ao reabrir o navegador.
- [x] Dado o preview de um PR, quando acesso, então a senha também é exigida.

## 7. Requisitos não funcionais
- Comparação da senha em tempo constante; senha nunca aparece em log nem na URL.
- Funciona no celular e no computador.

## 8. Casos de borda
- `APP_PASSWORD` não definida: o app **bloqueia tudo** (falha fechada), nunca libera.
- Tentativas repetidas: aceito no MVP sem limite; registrar como risco (força bruta) para a v1.
- Chave da sessão derivada da senha (decisão do PMO): risco aceito no MVP; separar em `SESSION_SECRET` na v1.
- Arquivos estáticos (`/_next`, favicon) ficam fora da verificação.

## 9. Perguntas em aberto
N/A

_Registro:_
- Mesma senha em produção e preview? Recomendação: senhas diferentes, para poder compartilhar um preview sem expor produção.
Resposta: podem ser senhas diferentesm eu salvo
Resolvido: seção 2.
