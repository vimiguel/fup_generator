# SPEC-025: Ver a revisão do agente

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-008
**Sprint:** 03
**Depende de:** SPEC-024
**Referências:** RN01, D13, SPEC-022, SPEC-023

## 1. Objetivo
Como analista, quero ver os ajustes sugeridos pelo revisor por criticidade e o que pode expor a área, para decidir se aprovo ou corrijo o Notion.

## 2. Escopo
**Inclui:**
- No painel do projeto com a análise gerada, um bloco "Revisão", a partir do campo `revisao` (SPEC-022, SPEC-023):
  - sinal "Pronta para enviar: sim/não" e o resumo do revisor;
  - ajustes agrupados por criticidade (alta, média, baixa), cada um com onde, o problema e a sugestão;
  - pontos de melhoria e "o que pode expor a área" (jogo político);
  - conferência sem LLM: citações sem fonte e seções vazias (RN01). Quando a conferência mudou o sinal (revisor disse "sim", conferência "não"), a tela diz o motivo.
- Tempo e custo da geração (`revisao.custo`) em uma linha discreta (tempo total e tokens).

**Não inclui:**
- Reescrever o texto a partir da revisão (D13); aprovar (SPEC-026).

## 3. Regras de negócio
- RN01: citação sem fonte e seção vazia aparecem sinalizadas.

## 4. Fluxo esperado
1. Analista abre um projeto "Para revisar".
2. Vê a revisão ao lado da análise (SPEC-024) e decide o que corrigir.

## 5. Dados
- Lê: Analise (`revisao`). Não grava nada.

## 6. Critérios de aceite
- [x] [auto] Dado uma revisão com ajustes de várias criticidades, quando monto o bloco, então eles saem agrupados na ordem alta, média, baixa.
- [x] [auto] Dado o revisor com "sim" e a conferência com citação sem fonte, quando monto o bloco, então aparece "não" com o motivo "citação sem fonte".
- [x] [auto] Dado uma revisão sem ajustes e pronta, quando monto o bloco, então aparece "Pronta para enviar: sim" sem lista de ajustes.
- [ ] Dado o Antifraude gerado, quando abro o painel, então os ajustes estão legíveis e ligados ao trecho da análise. _Implementado (cada ajuste mostra o trecho em "onde"); não conferido no navegador._

## 7. Requisitos não funcionais
- Só leitura.

## 8. Casos de borda
- Análise sem `revisao` (gerada antes da SPEC-023): o bloco avisa "Revisão indisponível: gere de novo".

## 9. Perguntas em aberto
N/A
