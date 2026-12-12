# SPEC-017: Bloquear edição de projeto com ciclo aberto

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-005
**Sprint:** 03
**Depende de:** SPEC-015
**Referências:** RN30 (substitui a RN09), RN18, D7

## 1. Objetivo
Como PMO, quero que os dados de um projeto não mudem enquanto ele estiver em um ciclo de FUP aberto, para que a rodada de reports use dados estáveis.

## 2. Escopo
**Inclui:**
- RN30 passa a valer: com o projeto em um ciclo aberto, o formulário de dados do projeto (nome, descrição, analista) fica somente leitura, com o aviso "Este projeto não pode ser editado enquanto estiver em um ciclo de FUP aberto" e o atalho para o ciclo.
- Projeto fora dos ciclos abertos continua editável, mesmo com outros ciclos abertos.
- A gravação também recusa a edição no servidor, com a mesma mensagem.
- RN18: adicionar e editar trimestres continua livre.

**Não inclui:**
- Bloquear exclusão de projeto (regra própria, fora da RN09).
- Bloquear cadastro de projeto novo.

## 3. Regras de negócio
- RN30: não é possível editar os dados de um Projeto enquanto ele estiver em um Ciclo de FUP aberto; projetos fora dos ciclos abertos continuam editáveis.
- RN18: editar um Trimestre não é bloqueado por Ciclo de FUP aberto.

## 4. Fluxo esperado
1. Analista abre a tela de um projeto que está em um ciclo aberto.
2. Vê os dados do projeto somente leitura, com o aviso e o atalho para o ciclo.
3. Consegue adicionar ou editar trimestres normalmente.
4. Depois que o ciclo é fechado, o formulário volta a ser editável.

## 5. Dados
- Lê: CicloFUP (status) e ProjetoCiclo. Nada novo.

## 6. Critérios de aceite
- [x] [auto] Dado o projeto em um ciclo aberto, quando salvo a edição do projeto, então nada é gravado e recebo a mensagem da RN30.
- [x] [auto] Dado um ciclo aberto sem o projeto, quando salvo a edição do projeto, então é gravada.
- [x] [auto] Dado o projeto só em ciclos finalizados, quando salvo a edição, então é gravada.
- [x] [auto] Dado o projeto em um ciclo aberto, quando edito um trimestre do projeto, então é gravado (RN18).
- [ ] Dado o projeto em um ciclo aberto, quando abro a tela do projeto, então vejo os dados somente leitura com o aviso. _(Implementado; não conferido no navegador.)_

## 7. Requisitos não funcionais
- A regra é conferida no servidor, não só na tela.

## 8. Casos de borda
- Projeto entra num ciclo aberto entre abrir a tela e salvar: a gravação é recusada com a mensagem.
- Ciclo fechado entre abrir a tela e salvar: a tela ainda mostra o bloqueio até ser recarregada.

## 9. Perguntas em aberto
N/A

_Registro:_
- A RN09 diz "enquanto houver um Ciclo de FUP aberto". Vale qualquer ciclo aberto, ou só os ciclos abertos em que o projeto está? Recomendação: só os ciclos em que o projeto está, para não travar projetos que não estão na rodada. Se aprovar, a RN09 precisa ser ajustada no Notion antes do /aprovar.
Resposta, só cilcos abertos em que o projeto está
Resolvido: RN30 registrada no Notion (substitui a RN09) e sincronizada; seções 1, 2, 3, 4, 6 e 8
