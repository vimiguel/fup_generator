# SPEC-031: Página do projeto com todas as entregas

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-010
**Sprint:** 04
**Depende de:** SPEC-030, SPEC-029
**Referências:** RN01, RN02, RN25, RN33, D2, D15 (proposta, no Notion)

## 1. Objetivo
Como analista, quero que a página do meu projeto mostre todas as entregas (até 10) com as cores certas, para não precisar completar no Canva.

## 2. Escopo
**Inclui:**
- Conversão da Análise aprovada (formato v2) nos campos do modelo v2: cabeçalho, quadro de entregas (até 10 linhas, ordem da RN25), destaques, outras entregas, próximos passos, backlog com descrição e links (etapa 1 da D15). Base: a conversão do script da SPEC-027.
- Preencher a página no Canva com os selos de cor (SPEC-029).
- Depois de preencher, pela edição do Canva: apagar as linhas do quadro que sobram e aproximar os blocos abaixo do quadro (RN33).
- Mais de 10 entregas: a página não é gerada e o erro diz quantas são e o limite (RN33).
- Aviso na revisão da análise para nome de entrega maior que o limite da coluna (32 caracteres, conferido na página do Antifraude gerada no modelo v2; se a conferência mostrar outro limite, o número é ajustado na implementação): o nome vem do Notion (RN02) e o analista encurta lá.
- Função única `montarPaginaDoProjeto(analise)` em `lib/canva` e script para gerar uma página de teste.

**Não inclui:**
- Linha do tempo (SPEC-032). Juntar as páginas e o botão no ciclo (FTE-012).
- Limites de texto do redator (FTE-011). Cor do Prazo vencido.

## 3. Regras de negócio
- RN33: até 10 entregas; linhas que sobram somem e os blocos sobem; acima de 10, não gera.
- RN25: ordem do quadro. RN02: status, prazos e prioridades copiados da fonte. RN01: vazio sinalizado (campo vazio vai como "-").

## 4. Fluxo esperado
1. A aplicação confere o número de entregas (até 10).
2. Converte a Análise nos campos e preenche a página.
3. Abre a edição, apaga as linhas vazias do quadro e sobe os blocos de baixo; salva.
4. Devolve o id e o link da página.

## 5. Dados
- Lê `Analise.conteudo` (v2) e `ConexaoCanva` (token e selos). Nenhum campo novo.

## 6. Critérios de aceite
- [x] [auto] Dada uma Análise v2 com 6 entregas, quando convertida, então as linhas 1 a 6 vão preenchidas na ordem da RN25 e as linhas 7 a 10 ficam marcadas para apagar.
- [x] [auto] Dada uma Análise com 11 entregas, então a conversão recusa com a mensagem do limite (RN33).
- [x] [auto] Dada uma entrega com nome acima do limite, então a revisão mostra o aviso com o nome.
- [x] Dado o Antifraude (6 entregas), quando a página é gerada, então as 6 aparecem com as cores certas, não sobra linha vazia e nenhum bloco invade outro. _Conferido em 15/12/2026: https://www.canva.com/design/DAHd1Lv2tus/edit. Os 5 nomes acima de 32 caracteres quebram em 2 linhas e encostam na linha de baixo; são exatamente os que a revisão avisa para encurtar no Notion (limite de 32 confirmado: 33 caracteres já quebra)._
- [x] Dado um projeto com 2 entregas, quando a página é gerada, então os blocos de baixo sobem e não fica buraco. _Conferido em 15/12/2026 com a análise do Antifraude reduzida a 2 entregas: https://www.canva.com/design/DAHd1Dcs-PA/edit_

## 7. Requisitos não funcionais
- Uma geração por vez (D14); poucas transações de edição por página (limite de chamadas do Canva).

## 8. Casos de borda
- Análise sem entregas: quadro com todas as linhas apagadas e blocos de baixo encostados no título do quadro.
- Análise no formato antigo (v1): recusa com mensagem para gerar a análise de novo.
- Falha do Canva no meio da edição: a página fica sem link para o ciclo; nada é gravado na Análise.

## 9. Perguntas em aberto
N/A

_Registro:_
- O limite do aviso de nome de entrega é 32 caracteres (medido no modelo antigo). Recomendação: usar 32 e conferir na página do Antifraude gerada no modelo v2; se mudar, ajustar o número na implementação.
Resposta: seguiremos a recomendação
Resolvido: seção 2 (limite de 32 caracteres, conferido no modelo v2)
