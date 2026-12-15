# SPEC-032: Linha do tempo em cascata

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-010
**Sprint:** 04
**Depende de:** SPEC-030
**Referências:** RN32, RN02, D15 (proposta, no Notion), SPEC-027 (resultado da linha do tempo)

## 1. Objetivo
Como analista, quero que a linha do tempo desça em cascata pelas datas de início e continue editável no Canva, para ler a sequência dos épicos de relance e fazer ajustes finos antes da reunião.

## 2. Escopo
**Inclui:**
- O cálculo do roadmap da Análise passa a seguir a RN32: barras de cima para baixo pela data de início; com a mesma data, a mais curta primeiro (hoje segue a RN26, já substituída).
- Na página preenchida, pela edição do Canva (etapa 2 da D15):
  - posicionar e redimensionar cada barra pelo Prazo, nos 3 meses do trimestre;
  - escrever o nome do épico na barra;
  - nome que não cabe na barra vai fora dela, logo à direita; sem espaço à direita, à esquerda; sem cortar texto;
  - posicionar a marca de "hoje" na faixa acima das barras e ajustar a linha dela até a última barra;
  - apagar as barras que sobram.
- Mais de 10 épicos no trimestre: a página mostra os 10 primeiros pela RN32 e a revisão da análise avisa quais ficaram fora, sem bloquear a geração.
- As barras continuam blocos comuns do Canva, que o analista redimensiona à mão.
- Função `ajustarLinhaDoTempo(pagina, roadmap)` em `lib/canva` (base: `linha-do-tempo.ts`).
- _Ajustes na implementação (15/12/2026):_ a função ficou como `ajusteDaLinhaDoTempo` e roda na mesma edição do quadro (SPEC-031), uma transação por página. A ordem da RN32 também é aplicada ao montar a página, para análises gravadas antes da RN32. O Canva não redimensiona caixa de texto pela edição: o nome fora da barra é posicionado pelo alinhamento do texto.

**Não inclui:**
- Quadro de entregas e blocos de baixo (SPEC-031). Juntar as páginas (FTE-012).

## 3. Regras de negócio
- RN32: ordem em cascata, posição pelo Prazo, marca de hoje.
- RN02: início e fim vêm do Prazo do Notion, sem IA.

## 4. Fluxo esperado
1. A aplicação calcula as barras (RN32) e a posição de cada uma no modelo v2.
2. Abre a edição da página, posiciona barras, nomes e a marca de hoje, apaga as que sobram e salva.

## 5. Dados
- Lê o roadmap de `Analise.conteudo` (v2). Nenhum campo novo.

## 6. Critérios de aceite
- [x] [auto] Dados épicos de outubro, dois de novembro (dias 09 e 30) e um de dezembro, então a ordem é outubro → 09/11 → 30/11 → dezembro.
- [x] [auto] Dados dois épicos com a mesma data de início, então o mais curto vem primeiro.
- [x] [auto] Dado um nome maior que a barra, então ele vai à direita; numa barra que termina na borda, vai à esquerda.
- [x] Dado o Antifraude, quando a página é ajustada, então as 3 barras descem em cascata, o pino não cobre nenhum nome e as barras se redimensionam à mão no Canva. _Conferido em 15/12/2026: https://www.canva.com/design/DAHd1cIsL_Q/edit (barras são grupos comuns do Canva: retângulo + texto)._
- [x] Dado um projeto com 10 épicos, então as 10 barras aparecem sem sobrepor. _Conferido com o Antifraude e 10 épicos de teste: https://www.canva.com/design/DAHd1bp2eV8/edit_
- [x] Dado um projeto com 1 épico, então só 1 barra fica e a linha do "hoje" termina nela. _Conferido com o Antifraude e 1 épico de teste: https://www.canva.com/design/DAHd1VxKQcM/edit_

## 7. Requisitos não funcionais
- Uma transação de edição por página, quando possível (limite de chamadas do Canva).

## 8. Casos de borda
- Hoje fora do trimestre: a marca de hoje é apagada.
- Épico sem Prazo: não vira barra (como hoje, `sem_prazo`).
- Épico que começa antes ou termina depois do trimestre: a barra é cortada na borda do trimestre.

## 9. Perguntas em aberto
N/A

_Registro:_
- Mais de 10 épicos no trimestre: o que fazer com os que não cabem? Recomendação: mostrar os 10 primeiros pela RN32 e avisar na revisão quais ficaram fora (sem bloquear a geração).
Resposta: sim, seguiremos a recomendação
Resolvido: seção 2 (10 primeiros pela RN32 e aviso na revisão)
