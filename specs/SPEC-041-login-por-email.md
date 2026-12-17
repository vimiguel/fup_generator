# SPEC-041: Login por e-mail

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-015
**Sprint:** 06
**Depende de:** N/A (substitui a SPEC-004)
**Referências:** D16 (substitui D8), D1, D9, RN42, RN43, RN45, Entidades (`Usuario`), guia "Liberar acesso por email" (subpágina da Sprint 06), Miro: N/A

## 1. Objetivo
Como par ou líder do PMO, quero entrar com o meu e-mail e a minha senha e gerar a FUP do ciclo, para cobrir o PMO quando ele não puder.

## 2. Escopo
**Inclui:**
- Entidade `Usuario` e migração (só a tabela nova; nenhuma outra tabela ganha `usuario_id`).
- Script `db:criar-dono`, idempotente: cria o dono a partir de `DONO_EMAIL` e `DONO_SENHA`. Se o e-mail já existe, garante perfil dono e status ativo, sem trocar a senha. Roda no build, logo após as migrações (produção e preview), sem passo manual.
- Tela `/entrar` com e-mail e senha. Erro único: "E-mail ou senha incorretos". "Sair" continua no menu lateral.
- Sessão em cookie assinado com `SESSAO_SEGREDO`, carregando o usuário e uma marca da senha atual (nunca a senha). Validade de 7 dias, como hoje. Se a senha muda, a sessão cai.
- Duas camadas: o proxy confere a assinatura e a validade do cookie (sem banco); toda página, ação do servidor e rota de API confere o usuário no banco (`verificarUsuario()`).
- Fim da senha única: `APP_PASSWORD` sai do código, do `.env.example` e da conferência de variáveis do build; entram `SESSAO_SEGREDO`, `DONO_EMAIL` e `DONO_SENHA`.
- Só `crypto` nativo do Node: senha com scrypt e sal, comparações em tempo constante (D16).

**Não inclui:**
- Página de acessos, liberar acesso e gerar nova senha (SPEC-042).
- Cada usuário ver só os próprios projetos; registrar quem gerou ou aprovou cada análise; envio de e-mail, "esqueci minha senha", autocadastro; excluir ou desativar usuário; homologação (FTE-015, seção 7).

## 3. Regras de negócio
- RN42: e-mail único, guardado em minúsculas e sem espaços nas pontas; o login aceita o e-mail digitado com maiúsculas ou espaços.
- RN43: senha nunca guardada em texto. O dono usa a senha de `DONO_SENHA`.
- RN45: usuário pendente vira ativo no primeiro login com sucesso.
- D16: todo usuário logado vê e usa tudo; sem limite de tentativas (risco aceito).

## 4. Fluxo esperado
1. Pessoa sem sessão abre qualquer página → vai para `/entrar` (rota de API sem sessão → 401).
2. Digita e-mail e senha corretos → volta para a página que tentou abrir (só caminhos internos).
3. E-mail inexistente ou senha errada → "E-mail ou senha incorretos", sem dizer qual dos dois.
4. Usa a aplicação normalmente; "Sair" apaga o cookie e volta para `/entrar`.

## 5. Dados
- Cria `Usuario` (id, email único, senha_hash, perfil dono | coordenador, status pendente | ativo, criado_em), conforme Entidades.
- Nenhuma outra entidade muda. Conferir que a migração não apaga o índice `analise_uma_aprovada_por_projeto_ciclo`.

## 6. Critérios de aceite
- [x] [auto] Dado e-mail e senha certos, quando entro, então recebo o cookie de sessão e acesso a página pedida.
- [x] [auto] Dada senha errada ou e-mail inexistente, quando tento entrar, então vejo "E-mail ou senha incorretos" e nenhum cookie é criado.
- [x] [auto] Dado e-mail digitado com maiúsculas e espaços, quando entro, então entro normalmente.
- [x] [auto] Dado usuário pendente, quando entra pela primeira vez, então passa a ativo.
- [x] [auto] Dada a senha do usuário trocada no banco, quando ele abre a próxima página, então vai para `/entrar`.
- [x] [auto] Dado `SESSAO_SEGREDO` trocado ou cookie adulterado, quando acesso `/`, então vou para `/entrar`; em `/api/*`, recebo 401.
- [x] [auto] Dado o script do dono rodado duas vezes, então existe um único dono ativo e a senha não muda na segunda vez.
- [x] [auto] Toda página, ação do servidor e rota de API (fora `/entrar`) chama `verificarUsuario()` (checagem no `testar`).
- [x] [auto] Dado destino `//site.com` ou `/\site.com` em `?de=`, quando entro, então vou para `/`.
- [ ] Em produção, o dono entra com `DONO_EMAIL` e `DONO_SENHA` pelo https://fup-generator.vercel.app, sem login da Vercel. _(conferir após o deploy, com as variáveis cadastradas na Vercel)_

## 7. Requisitos não funcionais
- Senha nunca em log, URL ou HTML; só o hash vai ao banco.
- Cookie `httpOnly`, `sameSite=lax`, `secure` em produção.
- Sem `SESSAO_SEGREDO`: ninguém entra (falha fechada) e `/entrar` avisa "Acesso não configurado".
- Nada exclusivo da Vercel (D1).

## 8. Casos de borda
- Pessoa logada com a senha única no momento da troca: o cookie antigo é recusado e ela vai para `/entrar`.
- `DONO_EMAIL` ou `DONO_SENHA` vazios: o script para com mensagem clara, sem criar nada.
- Preview usa o banco de desenvolvimento (D9): o dono do preview é outro registro. Por ora, `DONO_SENHA` é a mesma em produção e preview (melhoria registrada: separar as senhas).
- Volta do login do Canva (`/api/canva/retorno`): continua funcionando para quem está logado.

## 9. Perguntas em aberto
N/A

_Registro:_
- Quanto tempo a sessão dura? Recomendação: 7 dias, como hoje (o guia usa 30).
Resposta: 7 dias mesmo
Resolvido: seção 2.
- Onde o script do dono roda? Recomendação: no build, logo após as migrações (produção e preview), para o dono existir sem passo manual; é idempotente e não troca a senha.
Resposta: concordo
Resolvido: seção 2.
- `DONO_SENHA` igual em produção e preview? Recomendação: diferentes, como era com a `APP_PASSWORD` (SPEC-004).
Resposta: No momento, vamos com uma senha igual pra ambas, mas registra na tabela de feedbacks e melhorias do notion que isso precisa ser feito
Resolvido: seção 8.
