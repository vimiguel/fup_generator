# SPEC-017: Bloquear edição de projeto com ciclo aberto

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** rascunho
**Feature:** FTE-005
**Sprint:** 03
**Depende de:** SPEC-015
**Referências:** RN09, RN18, D7

## 1. Objetivo
Como PMO, quero que os dados de um projeto não mudem enquanto houver ciclo de FUP aberto, para que a rodada de reports use dados estáveis.

## 2. Escopo
**Inclui:**
- RN09 passa a valer: com ciclo aberto, o formulário de dados do projeto (nome, descrição, analista) fica somente leitura, com o aviso "Este projeto não pode ser editado enquanto houver ciclo de FUP aberto" e o atalho para o ciclo.
- A gravação também recusa a edição no servidor, com a mesma mensagem.
- RN18: adicionar e editar trimestres continua livre.

**Não inclui:**
- Bloquear exclusão de projeto (regra própria, fora da RN09).
- Bloquear cadastro de projeto novo.

## 3. Regras de negócio
- RN09: não é possível editar um Projeto enquanto houver um Ciclo de FUP aberto.
- RN18: editar um Trimestre não é bloqueado por Ciclo de FUP aberto.

## 4. Fluxo esperado
1. Analista abre a tela do projeto com um ciclo aberto.
2. Vê os dados do projeto somente leitura, com o aviso e o atalho para o ciclo.
3. Consegue adicionar ou editar trimestres normalmente.
4. Depois que o ciclo é fechado, o formulário volta a ser editável.

## 5. Dados
- Lê: CicloFUP (status) e ProjetoCiclo. Nada novo.

## 6. Critérios de aceite
- [ ] [auto] Dado um ciclo aberto, quando salvo a edição do projeto, então nada é gravado e recebo a mensagem da RN09.
- [ ] [auto] Dado só ciclos finalizados, quando salvo a edição, então é gravada.
- [ ] [auto] Dado um ciclo aberto, quando edito um trimestre do projeto, então é gravado (RN18).
- [ ] Dado um ciclo aberto, quando abro a tela do projeto, então vejo os dados somente leitura com o aviso.

## 7. Requisitos não funcionais
- A regra é conferida no servidor, não só na tela.

## 8. Casos de borda
- Ciclo aberto entre abrir a tela e salvar: a gravação é recusada com a mensagem.
- Ciclo fechado entre abrir a tela e salvar: a tela ainda mostra o bloqueio até ser recarregada.

## 9. Perguntas em aberto
- A RN09 diz "enquanto houver um Ciclo de FUP aberto". Vale qualquer ciclo aberto, ou só os ciclos abertos em que o projeto está? Recomendação: só os ciclos em que o projeto está, para não travar projetos que não estão na rodada. Se aprovar, a RN09 precisa ser ajustada no Notion antes do /aprovar.
Resposta, só cilcos abertos em que o projeto está
