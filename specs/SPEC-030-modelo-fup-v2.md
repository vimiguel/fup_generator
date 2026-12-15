# SPEC-030: Modelo FUP v2 no Canva

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-010
**Sprint:** 04
**Depende de:** SPEC-028
**Referências:** RN25, RN32, RN33, D2, D15 (proposta, no Notion), SPEC-027 (geometria do modelo)

## 1. Objetivo
Como analista, quero um modelo do Canva preparado para a Análise real (até 10 épicos e 10 entregas), para que a página do meu projeto saia completa sem ajuste à mão.

## 2. Escopo
**Inclui:**
- A aplicação cria, pela edição do Canva (SPEC-028), uma **cópia** do modelo oficial `DAHc_YYyfxc` só com a página do projeto (a capa do report do ciclo fica para a FTE-012), com:
  - 10 barras de épico identificáveis (cada barra = retângulo + texto, como hoje), na área dos 3 meses;
  - faixa livre acima das barras para o pino de "hoje", para ele não cobrir o nome da 1ª barra;
  - quadro de entregas com 10 linhas, cada uma com os campos de texto e os 2 campos de selo (`E{n}_SELO_PRIORIDADE`, `E{n}_SELO_STATUS`);
  - os campos de preenchimento automático com os nomes que a aplicação espera.
- Script que cria a cópia e imprime o link para o PMO conferir.
- Depois do ok do PMO, o id da cópia **substitui** o valor de `CANVA_MODELO_DESIGN_ID` (uma variável só). Os scripts de prova antigos, feitos para o modelo de 5 entregas, deixam de valer.
- Lista dos campos esperados atualizada para 10 linhas (`camposEsperados()`), conferida contra o modelo antes de gerar.
- _Ajustes na implementação (15/12/2026, aprovados pelo PMO):_ a base da cópia é o modelo de preenchimento atual ("FUP template", montado a partir do `DAHc_YYyfxc` na SPEC-005), que já tem só a página do projeto e os 44 campos; nenhum dos dois é alterado. Para caber 10 barras e 10 linhas na página A4, barras e blocos de baixo ficaram mais baixos (geometria em `lib/canva/modelo-v2.ts`). A edição pelo servidor não marca campos de preenchimento: os 30 campos das linhas 6 a 10 foram marcados uma vez pelo conector do Canva do chat (caso de borda abaixo); a geração não precisa marcar campos.

**Não inclui:**
- Preencher a página e posicionar barras (SPEC-031 e SPEC-032).
- Juntar as páginas e o botão no ciclo (FTE-012). Limites de texto do redator (FTE-011). Cor do Prazo vencido.
- Alterar o modelo oficial `DAHc_YYyfxc` (a v2 é uma cópia).

## 3. Regras de negócio
- RN33: o quadro comporta até 10 entregas.
- RN32: a área das barras comporta a cascata de até 10 épicos.
- RN25: colunas e ordem do quadro de entregas.
- D2: tudo do Canva em `lib/canva`.

## 4. Fluxo esperado
1. O PMO roda o script; a aplicação copia o modelo oficial e monta a v2 pela edição do Canva.
2. O script imprime o link; o PMO confere no Canva.
3. Aprovado, o PMO troca o valor de `CANVA_MODELO_DESIGN_ID` pelo id da v2 (local e Vercel).

## 5. Dados
- Nenhuma entidade muda. Configuração: id do modelo em variável de ambiente (sem valor no `.env.example`).

## 6. Critérios de aceite
- [x] Dado o script rodado, quando o PMO abre o link, então a cópia tem 10 barras, a faixa do pino e 10 linhas de entregas, e o modelo oficial continua igual. _Aprovado pelo PMO em 15/12/2026: https://www.canva.com/design/DAHd1EjLF1A/edit_
- [x] [auto] Dada a lista de campos esperados, então ela tem os campos das 10 linhas de entregas (texto e selos), sem nomes repetidos.
- [x] Dado o modelo v2, quando a aplicação lê os campos do modelo no Canva, então todos os campos esperados existem com o tipo certo. _Conferido em 15/12/2026: 74 de 74 campos no design `DAHd1EjLF1A`._

## 7. Requisitos não funcionais
- Respeitar o limite de chamadas por minuto do Canva (edições em poucas transações).

## 8. Casos de borda
- A edição do Canva não consegue criar um campo de preenchimento automático (ex.: campo de imagem): o script para e diz qual; o PMO marca o campo à mão no Canva, como na SPEC-005.
- O modelo oficial muda depois da cópia: a v2 não acompanha; refazer a cópia é rodar o script de novo.

## 9. Perguntas em aberto
N/A

_Registro:_
- A v2 tem só a página do projeto ou mantém as 3 páginas do modelo atual (capa, modelo, exemplo KYC)? Recomendação: só a página do projeto; a capa do report do ciclo fica para a FTE-012.
Resposta: concordo
Resolvido: seção 2 (cópia só com a página do projeto)
- O id da v2 substitui `CANVA_MODELO_DESIGN_ID` ou vira variável nova? Recomendação: substitui (uma variável só; a prova antiga deixa de valer).
Resposta: substitui 
Resolvido: seções 2 e 4 (mesma variável; scripts de prova antigos deixam de valer)
