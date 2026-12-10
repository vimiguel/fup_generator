# SPEC-009: Excluir projeto

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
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
- Tratamento de Ciclo de FUP que fica sem análises: o ciclo é mantido como está; decidir junto com a revisão da RN08 (PMO, 10/12/2026).
- Travas ligadas a Ciclo de FUP aberto (ex.: RN09): valem na sprint que criar o Ciclo de FUP.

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
- [x] [auto] (banco) Dado um projeto sem análises, quando excluído, então ele some do banco.
- [x] [auto] (banco) Dado um projeto com análises, quando excluído, então o projeto e todas as suas análises somem, e as análises de outros projetos continuam.
- [x] [auto] (banco) Dado um projeto com análises, quando a exclusão falha no meio, então nada é apagado.
- [x] Dado a confirmação aberta, quando cancelo, então o projeto continua na lista.

## 7. Requisitos não funcionais
- Ação destrutiva sempre com confirmação explícita.

## 8. Casos de borda
- Projeto já excluído em outra aba: mensagem "projeto não encontrado" e a lista é recarregada.
- Ciclo de FUP que fica sem nenhuma análise após a exclusão: o ciclo é mantido (decisão provisória do MVP).

## 9. Perguntas em aberto
N/A
