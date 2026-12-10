# SPEC-009: Excluir projeto

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** rascunho
**Feature:** FTE-001
**Sprint:** 01
**Depende de:** SPEC-007
**Referências:** RN08, D7

## 1. Objetivo
Como analista, quero excluir um projeto que não acompanho mais, para manter a lista limpa.

## 2. Escopo
**Inclui:**
- Na lista de projetos, ação "Excluir".
- Confirmação antes de excluir, com o nome do projeto e a quantidade de análises que serão apagadas junto (ex.: "Excluir o projeto PIX e suas 3 análises? Não dá para desfazer.").
- Exclusão das análises do projeto e do projeto numa única operação: ou tudo é apagado, ou nada é.
- A trava atual do banco (não apagar projeto com análises, SPEC-003) é mantida; quem apaga as análises primeiro é a aplicação. Assim a regra provisória (RN08) é fácil de desfazer.

**Não inclui:**
- Lixeira, arquivamento ou desfazer.
- Regra definitiva para projetos com análises (RN08 é provisória).

## 3. Regras de negócio
- RN08: excluir um Projeto exclui também as suas Análises, após confirmação do usuário. Regra provisória do MVP.

## 4. Fluxo esperado
1. Analista clica em "Excluir" no projeto.
2. Vê a confirmação com o nome e o número de análises.
3. Confirma: o projeto e suas análises somem; volta para a lista com o aviso "Projeto excluído".
4. Cancela: nada muda.

## 5. Dados
- Apaga Analise (todas do projeto) e Projeto.
- Nenhum campo novo; nenhuma migração.

## 6. Critérios de aceite
- [ ] [auto] (banco) Dado um projeto sem análises, quando excluído, então ele some do banco.
- [ ] [auto] (banco) Dado um projeto com análises, quando excluído, então o projeto e todas as suas análises somem, e as análises de outros projetos continuam.
- [ ] [auto] (banco) Dado uma falha no meio da exclusão, então nada é apagado.
- [ ] Dado a confirmação aberta, quando cancelo, então o projeto continua na lista.

## 7. Requisitos não funcionais
- Ação destrutiva sempre com confirmação explícita.

## 8. Casos de borda
- Projeto já excluído em outra aba: mensagem "projeto não encontrado" e a lista é recarregada.
- Ciclo de FUP que fica sem nenhuma análise após a exclusão: ver seção 9.

## 9. Perguntas em aberto
- Se a exclusão deixar um Ciclo de FUP sem nenhuma análise (as entidades dizem que um ciclo tem 1..N análises), o que fazer com o ciclo? Recomendação: manter o ciclo como está no MVP (hoje não existem ciclos) e decidir junto com a revisão da RN08.
Concordo, mas no futuro, precisamos não deixar que seja possivel editar um projeto enquanto um ciclo de FUP estiver aberto
