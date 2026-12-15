# SPEC-028: Conectar o Canva pelo app

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-009
**Sprint:** 04
**Depende de:** SPEC-027
**Referências:** D1, D2, D8, D14, D15 (proposta), Entidades (ConexaoCanva)

## 1. Objetivo
Como PMO, quero conectar a conta do Canva pelo app e saber se ela continua conectada, para que o report seja gerado em produção sem depender da máquina de ninguém.

## 2. Escopo
**Inclui:**
- **Primeiro passo (prova curta):** com o login feito pelo app, o servidor da aplicação edita um design gerado no Canva (mover, redimensionar e apagar um elemento). Resultado registrado na spec. Se não funcionar, a spec é **descartada** e o PMO decide o plano B (app dentro do editor do Canva, construído por nós), que vira ADR e feature novas.
- Botão "Conectar Canva" na tela do ciclo, ao lado de "Gerar report", visível só quando o Canva não está conectado.
- Login do Canva pelo navegador com retorno numa rota do app (produção e localhost), pedindo de uma vez as autorizações de preencher e de editar designs. Se a prova mostrar que a edição exige um login separado, o PMO conecta duas vezes e o ciclo mostra o status de cada conexão (o segundo token exige atualizar a ConexaoCanva em Entidades, no Notion, antes de implementar essa parte).
- ConexaoCanva no banco: tokens cifrados com chave em variável de ambiente, renovados a cada uso; o token novo sempre substitui o anterior (D14).
- Se a renovação falhar, a conexão é marcada como caída e a tela volta a mostrar "Conectar Canva".
- `lib/canva/oauth.ts` passa a servir o app (hoje só o script local); o script da prova continua funcionando.

**Não inclui:**
- Gerar o report (FTE-012) e montar a página (FTE-010).
- Selos de cor (SPEC-029).
- Uma conta por analista (v1). Conectar pelo preview de PR.

## 3. Regras de negócio
- D14: uma conta (a do PMO), token no banco cifrado, renovado a cada uso; falhou → pedir para conectar de novo.
- D2: tudo do Canva fica em `lib/canva`. D8: telas e rotas atrás da senha única (inclusive o retorno do login).
- D1: nada exclusivo da Vercel; configuração só por variáveis de ambiente.

## 4. Fluxo esperado
1. PMO abre um ciclo e vê "Conectar Canva".
2. Clica, faz login no Canva e autoriza.
3. Volta ao ciclo com "Canva conectado"; o botão some.
4. Em qualquer uso posterior, a aplicação renova o token sozinha. Se o Canva recusar, o ciclo volta a mostrar "Conectar Canva".

## 5. Dados
- Cria a tabela ConexaoCanva (Entidades): `token_acesso`, `token_renovacao` (cifrados), `expira_em`, `selos` (vazio nesta spec), `atualizado_em`. No máximo uma linha.
- Variável de ambiente nova para a chave de criptografia (Vercel e `.env.example`, sem valor).

## 6. Critérios de aceite
- [x] Prova: dado o Canva conectado pelo app, quando o servidor move, redimensiona e apaga um elemento de um design gerado, então a mudança aparece no Canva. Resultado e fonte registrados aqui.
  _Resultado (15/12/2026): funcionou._ A API REST do Canva não edita elementos; a edição fica no servidor MCP do Canva (`https://api.canva.com/connect/v1/mcp`), que aceita o login do nosso app com a opção "Canva MCP" ligada no Canva Developers. Exigências descobertas: login no formato anunciado pelo Canva (parâmetro `resource` e token em `/auth/v1/oauth/token`, metadados em `/.well-known/oauth-protected-resource/connect/v1/mcp`) e as permissões dessa lista (inclui `profile:read`, `folder`, `comment`, `brandtemplate`). Um login só serve para preencher (REST) e editar. A lista de ferramentas (`tools/list`) é recusada, mas as chamadas diretas funcionam: `copy-design`, `read-design` (abre a transação) e `edit-design` (`position_element`, `resize_element`, `delete_element`; aplicar com `keep_open` e salvar com `commit`). Script: `npm run prova:edicao` (cópias de teste DAHd00PnFwU e DAHd082rH4c). Conferido também com o token guardado pelo app.
- [x] Dado o Canva desconectado, quando o PMO abre um ciclo, então vê "Conectar Canva"; depois do login, vê "Canva conectado". _Conferido no app local (127.0.0.1:3000) em 15/12/2026._
- [x] [auto] Dado um token, quando é cifrado e decifrado com a chave, então volta igual; com outra chave, falha.
- [x] [auto] Dada uma renovação bem-sucedida, então o token de renovação novo substitui o antigo na ConexaoCanva.
- [x] [auto] Dada uma renovação recusada pelo Canva, então a conexão fica marcada como caída e o status volta a "não conectado".
- [x] Nenhum token aparece em log, tela ou resposta de rota. _Os erros mostram só status e código do Canva; o banco guarda só texto cifrado. O código de uso único do retorno do login aparece no log de acesso (padrão do OAuth; inútil sem o PKCE e já consumido)._

## 7. Requisitos não funcionais
- Segurança: tokens nunca em log nem no navegador; só o servidor decifra.
- O retorno do login valida o estado da requisição (PKCE), para não aceitar login de terceiros.

## 8. Casos de borda
- PMO cancela o login no Canva: volta ao ciclo com aviso, sem gravar nada.
- Chave de criptografia ausente ou trocada: mensagem clara de configuração e pedido de reconectar.
- Duas renovações ao mesmo tempo: a segunda usaria um token já trocado; gerações são uma de cada vez (D14).

## 9. Perguntas em aberto
N/A

_Registro:_
- Se a prova mostrar que a edição exige um login diferente do Canva (outra autorização ou outro app), conectar duas vezes é aceitável? Recomendação: sim, se não houver como pedir as duas num login só; o ciclo mostra o status de cada uma.
Resposta: sim
Resolvido: seção 2 (login)
