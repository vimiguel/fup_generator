# SPEC-042: Página de acessos

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-015
**Sprint:** 06
**Depende de:** SPEC-041
**Referências:** D16, RN42, RN43, RN44, RN45, Entidades (`Usuario`), FTE-002 (padrão visual), guia "Liberar acesso por email" (subpágina da Sprint 06), Miro: N/A

## 1. Objetivo
- Como PMO, quero liberar o acesso de uma pessoa digitando só o e-mail, para não precisar inventar senha nem configurar nada.
- Como PMO, quero gerar uma nova senha para alguém, para cortar um acesso antigo sem afetar os outros.

## 2. Escopo
**Inclui:**
- Página `/acessos` e item "Acessos" no menu lateral, visíveis só para o dono. Quem não é dono: item escondido e página e ações recusadas no servidor.
- Campo E-mail + botão "Gerar senha". E-mail novo → cria usuário coordenador, pendente, e mostra o quadro da senha.
- Quadro da senha: e-mail, senha, endereço de entrada e caixa "Texto para enviar" com botão "Copiar acesso". O texto traz só o título "Seu acesso ao FUP generator", endereço, e-mail e senha, sem aviso extra. Aviso: "Copie agora: ela não será mostrada de novo." Ao fechar, some para sempre.
- O endereço do texto vem do endereço por onde o dono está usando a aplicação (funciona em local, preview e produção sem configurar domínio).
- E-mail já cadastrado → aviso "Este e-mail já está cadastrado" e oferta de "Gerar nova senha".
- Lista de usuários: e-mail (com "(dono)"), selo Pendente/Ativo, data de criação e ação "Gerar nova senha" por linha.
- Confirmação "Gerar nova senha?": "A senha atual deixará de funcionar e a pessoa será desconectada. Projetos, ciclos e análises não mudam." Botões "Cancelar" e "Gerar nova senha". Confirmado → mostra o quadro da senha com a senha nova.

**Não inclui:**
- Excluir ou desativar usuário, trocar perfil, promover outro dono.
- Envio automático do acesso por e-mail; "esqueci minha senha"; autocadastro (FTE-015, seção 7).

## 3. Regras de negócio
- RN42: e-mail normalizado (minúsculas, sem espaços nas pontas) e único; e-mail inválido é recusado com "E-mail inválido".
- RN43: senha gerada com 12 caracteres de `a–z` e `2–9`, sem `0`, `o`, `1`, `l`; mostrada uma vez; só o hash é guardado.
- RN44: só o dono cria usuário e gera nova senha; nova senha exige confirmação, invalida a anterior e derruba a sessão aberta (pela marca da senha, SPEC-041). Sem limite de usuários.
- RN45: novo usuário nasce pendente; gerar nova senha não muda o status.

## 4. Fluxo esperado
1. Dono abre Acessos → digita o e-mail → "Gerar senha".
2. Vê o quadro da senha → "Copiar acesso" → envia por WhatsApp, e-mail ou Teams → fecha o quadro.
3. A pessoa aparece na lista como Pendente; depois do primeiro login, como Ativo.
4. Para cortar um acesso: "Gerar nova senha" na linha → confirma → a senha antiga para de valer; o dono decide se envia a nova.

## 5. Dados
- Lê e cria `Usuario`; na nova senha, altera só `senha_hash`. A lista nunca devolve o hash.
- Nenhuma outra entidade muda.

## 6. Critérios de aceite
- [x] [auto] Dado um coordenador, quando abre `/acessos` ou chama as ações, então é recusado no servidor; o menu não mostra "Acessos".
- [x] [auto] Dado e-mail novo válido, quando o dono gera a senha, então nasce um usuário coordenador pendente e a senha aparece uma vez.
- [x] [auto] Dadas 200 senhas geradas, então todas têm 12 caracteres só de `[a-km-np-z2-9]` e são diferentes.
- [x] [auto] Dado e-mail inválido, quando o dono gera a senha, então vê "E-mail inválido" e nada é criado.
- [x] [auto] Dado e-mail já cadastrado (até com maiúsculas), quando o dono tenta criar, então vê "Este e-mail já está cadastrado" e nada muda.
- [x] [auto] Dado clique duplo em "Gerar senha", então existe um único usuário com o e-mail.
- [x] [auto] Dada nova senha confirmada, então a antiga é recusada, a nova é aceita, a sessão aberta cai e o status não muda.
- [x] Dado "Cancelar" na confirmação, então nada muda e o servidor não é chamado.
- [ ] "Copiar acesso" copia endereço, e-mail e senha; o texto usa https://fup-generator.vercel.app quando o dono está em produção. _(conferido em local com http://localhost/entrar; conferir o endereço de produção após o deploy)_

## 7. Requisitos não funcionais
- Senha só no quadro: nunca em log, URL nem banco em texto; recarregar a página não a mostra de novo.
- "Copiar acesso" com alternativa quando a área de transferência falha.
- Confirmação com janela nativa (`<dialog>`): foco e Esc funcionam.
- Lista vira cartões no celular. Padrão visual da FTE-002.

## 8. Casos de borda
- Dono gera nova senha para si mesmo pela página (permitido): a própria sessão cai e ele entra com a senha nova; `DONO_SENHA` continua servindo só para criar o dono.
- E-mail com mais de 254 caracteres: "E-mail inválido".
- Lista vazia além do dono: mostra só o dono.

## 9. Perguntas em aberto
N/A

_Registro:_
- O texto do acesso leva algum aviso, como "você verá todos os projetos e ciclos"? Recomendação: não; só título "Seu acesso ao FUP generator", endereço, e-mail e senha.
Resposta: não
Resolvido: seção 2.
- O dono pode gerar nova senha para si mesmo pela página? Recomendação: sim (seção 8); é o jeito de trocar a própria senha.
Resposta: sim
Resolvido: seção 8.
