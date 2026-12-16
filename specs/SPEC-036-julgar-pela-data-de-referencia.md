# SPEC-036: Julgar pela data de referência do ciclo

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-013
**Sprint:** 05
**Depende de:** N/A
**Referências:** RN22, RN23, RN32, RN40, D13, prompts `agente-sinais` e `agente-revisor`

## 1. Objetivo
Como analista, quero que atraso, prazo e replanejamento sejam julgados pela data da FUP, para um ciclo gerado em outro dia não acusar atraso que ainda não existia, nem deixar de acusar um que já existe.

## 2. Escopo
**Inclui:**
- Os agentes de sinais e revisor passam a receber a **data de referência do ciclo** como data de julgamento, no lugar do dia em que a análise é gerada (RN40).
- Ajuste no código que monta a entrada desses agentes (`lib/agentes/sinais.ts`, `revisor.ts`, `escrever-analise.ts`, `revisar-analise.ts`, `lib/ciclo/gerar-analise.ts`).
- O campo de data na entrada desses agentes passa a se chamar `data_referencia` (data de referência do ciclo, para julgar prazo e atraso), conforme os prompts `agente-sinais` e `agente-revisor` atualizados no Notion.
- Testes unitários da nova data na entrada dos agentes.
- **Pré-requisito do `/implementar`:** o PMO atualiza os dois prompts no Notion e roda `/sincronizar prompts`; avisar o PMO antes de começar.

**Não inclui:**
- Comparação com a FUP anterior (SPEC-037 e SPEC-038).
- Período da análise (RN03): continua terminando na data da geração.
- Mudar o texto dos prompts à mão: a mudança vem do Notion pelo `/sincronizar`.
- Marca da linha do tempo no report: continua na data de hoje (RN32 mantida).
- "Atualizado em" do cabeçalho do report: continua o dia da geração.

## 3. Regras de negócio
- RN40: os agentes julgam prazo, atraso e replanejamento pela data de referência do Ciclo de FUP.
- RN22: o julgamento parte do prazo vigente da Entrega. RN23: quem julga é o LLM.

## 4. Fluxo esperado
1. O analista gera a análise de um projeto num ciclo com data de referência D.
2. A aplicação envia D aos agentes de sinais e revisor como a data para julgar prazos.
3. Uma entrega com prazo entre D e o dia da geração não aparece como atrasada; uma com prazo antes de D aparece.

## 5. Dados
- Lê `CicloFUP.data_referencia`. Nenhum campo novo.

## 6. Critérios de aceite
- [x] [auto] Dado um ciclo com data de referência 15/12/2026 e geração em 20/12/2026, quando a entrada do agente de sinais é montada, então a data de julgamento é 2026-12-15.
- [x] [auto] O mesmo vale para a entrada do agente revisor. (`lib/ciclo/gerar-analise.banco.test.ts`, `testar:completo`)
- [ ] Dado um ciclo com data de referência 16/12 e uma entrega com prazo 18/12, gerada em 20/12, então a análise não traz alerta de atraso dessa entrega. (Depende do julgamento do LLM: conferir no teste de ponta a ponta da SPEC-038.)

## 7. Requisitos não funcionais
- Sem custo extra de tokens: só muda o valor de um campo.

## 8. Casos de borda
- Data de referência no futuro (ciclo aberto antes da FUP): julga pela data de referência mesmo assim (a FUP acontece nesse dia).
- Análises já geradas não mudam até serem geradas de novo (RN29).

## 9. Perguntas em aberto
N/A

_Registro:_
- Os prompts `agente-sinais` e `agente-revisor` dizem hoje "`data_geracao`: data de hoje". Recomendação: no Notion, trocar por "`data_referencia`: data de referência do ciclo, a data para julgar prazo e atraso" e sincronizar antes do `/implementar`.
Resposta: seguiremos a recomdação, só me avise na implementação pra eu sincronizar antes de implementar
Resolvido: seção 2 (Inclui: nome do campo e pré-requisito do `/implementar`)
- A marca de "hoje" na linha do tempo do report (RN32) também passa a ser a data de referência? Recomendação: sim, para o report mostrar a mesma data que os alertas; exige ajustar o texto da RN32 no Notion.
Resposta: Sim
Resposta (PMO no chat, 16/12/2026, substitui a anterior): vamos manter a RN 32 mesmo
Resolvido: seção 2 (Não inclui: marca continua na data de hoje)
- O "Atualizado em" do cabeçalho do report hoje é o dia da geração. Recomendação: manter o dia da geração, porque mostra quando o texto foi feito.
Resposta: manter o dia da geração
Resolvido: seção 2 (Não inclui)
