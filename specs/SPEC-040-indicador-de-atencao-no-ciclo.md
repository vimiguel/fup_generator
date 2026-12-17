# SPEC-040: Indicador de atenção na tela do ciclo

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-014
**Sprint:** 05
**Depende de:** SPEC-039
**Referências:** RN37, RN39, FTE-002 (padrão visual), Entidades (`Analise.comparacao`), mock aprovado pelo PMO em 16/12/2026 (conversa)

## 1. Objetivo
Como analista, quero saber na tela do ciclo quais projetos têm pontos de atenção desde a última FUP, para priorizar a revisão.

## 2. Escopo
**Inclui:**
- Na lista de projetos do ciclo, abaixo do selo de status, uma etiqueta curta com a contagem de pontos de atenção da comparação (ex.: "4 pontos de atenção"), na cor de atenção do padrão visual.
- Projeto sem nenhuma atualização no Notion desde a última FUP: etiqueta "Sem atualização", em destaque mais forte.
- Sem nenhum ponto de atenção: etiqueta "N avanços" em verde (ex.: "2 avanços"; "1 avanço" no singular). Sem avanço nem atenção: sem etiqueta.
- Reaproveita a leitura da comparação da SPEC-039 (mesma função, sem LLM).
- Sem etiqueta quando: o projeto ainda não tem análise gerada, é a primeira FUP, ou a análise é antiga (sem `comparacao`).

**Não inclui:**
- Filtrar ou ordenar os projetos pela atenção; indicador no ciclo fechado; comparação no Canva (RN39).

## 3. Regras de negócio
- RN37: a comparação é com a FUP anterior do projeto. RN39: só no app.

## 4. Fluxo esperado
1. O analista abre o ciclo.
2. Vê em cada projeto quantos pontos de atenção há, quais não tiveram atualização e, nos sem atenção, quantos avanços.
3. Abre primeiro os projetos com mais atenção.

## 5. Dados
- Lê `Analise.comparacao` na busca do ciclo (já incluída na SPEC-039). Nenhum campo novo.

## 6. Critérios de aceite
- [x] [auto] Dada uma comparação com 4 pontos de atenção, quando a etiqueta é montada, então mostra "4 pontos de atenção" (e "1 ponto de atenção" no singular).
- [x] [auto] Dada uma comparação com "sem atualização", quando a etiqueta é montada, então mostra "Sem atualização".
- [x] [auto] Dada uma comparação sem pontos de atenção e com 2 avanços, quando a etiqueta é montada, então mostra "2 avanços" em verde ("1 avanço" no singular); sem avanço nem atenção, não há etiqueta.
- [x] [auto] Dada a primeira FUP ou análise sem comparação, quando a etiqueta é montada, então não há etiqueta.
- [x] No ciclo de teste de 17/12: Cobrança "4 pontos de atenção", App do Cliente "2 pontos de atenção", Antifraude "Sem atualização", Onboarding "2 avanços".

## 7. Requisitos não funcionais
- Sem chamada de LLM ao abrir a tela. A etiqueta cabe na linha do projeto no celular.

## 8. Casos de borda
- Análise aprovada: a etiqueta continua (serve de memória para a reunião).
- Comparação sem texto (só diferenças): sem etiqueta.

## 9. Perguntas em aberto
N/A

_Registro:_
- Sem nenhum ponto de atenção, a etiqueta mostra os avanços (ex.: "2 avanços", como no mock do Onboarding) ou fica vazia? Recomendação: mostrar "N avanços" em verde, para o analista ver que o projeto andou; sem avanço nem atenção, sem etiqueta.
Resposta: seguiremos a recomendação
Resolvido: seções 2, 4 e 6.
