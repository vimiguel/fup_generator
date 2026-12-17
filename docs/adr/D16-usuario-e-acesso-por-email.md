# D16: Usuário e acesso por e-mail

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 16/12/2026 · **Substitui:** D8

## Contexto
A senha única (D8) não identifica quem entrou nem permite cortar o acesso de uma pessoa só. A geração da FUP precisa poder ser feita por outras pessoas além do PMO (hoje o par e o líder; depois, quem mais precisar). FTE-015.

## Decisão
Login por e-mail e senha gerada pelo sistema.

- Dois perfis: **dono** (PMO, criado por script a partir de `DONO_EMAIL` e `DONO_SENHA`) e **coordenador**.
- Só o dono libera acesso e gera nova senha. Sem limite de usuários.
- Todos os usuários veem e usam tudo (projetos, ciclos, análises e report); não há separação por pessoa.
- Sem biblioteca de autenticação: só `crypto` nativo do Node (senha com scrypt, comparações em tempo constante).
- Sessão em cookie assinado com `SESSAO_SEGREDO`, que cai quando a senha muda.
- Sem envio automático de e-mail: o dono copia o acesso e envia por conta própria.

## Consequências
- A `APP_PASSWORD` sai; entra a entidade Usuário.
- Variáveis novas: `SESSAO_SEGREDO`, `DONO_EMAIL`, `DONO_SENHA`.
- Riscos aceitos: sem limite de tentativas de login, sem expiração de senha, sem "esqueci minha senha".
- O link de produção da Vercel continua público; a proteção é o login da aplicação.

_Alternativas descartadas:_ senha única (D8); bibliotecas como NextAuth ou Clerk (dependência a mais); envio automático de e-mail (infraestrutura de e-mail); um banco por usuário.
