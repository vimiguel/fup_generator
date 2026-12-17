# SPEC-039: Bloco "O que mudou" na revisão da análise

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-014
**Sprint:** 05
**Depende de:** SPEC-037, SPEC-038
**Referências:** RN37, RN39, FTE-002 (padrão visual), Entidades (`Analise.comparacao`), mock aprovado pelo PMO em 16/12/2026 (conversa)

## 1. Objetivo
Como analista, quero ver o que mudou desde a última FUP na mesma tela em que reviso a análise, para corrigir o Notion antes de aprovar.
Como quem conduz a FUP, quero ver o que mudou também no ciclo já fechado, para chegar briefado à reunião.

## 2. Escopo
**Inclui:**
- Na tela do ciclo, ao abrir a análise de um projeto, um bloco "O que mudou desde a última FUP" **no topo**, acima da prévia e da revisão do agente, reaproveitando o `DestaqueMudou` do padrão visual.
- Conteúdo, na ordem do mock: resumo de uma frase; **pontos de atenção primeiro**, com o tipo em linguagem de negócio (ex.: "Replanejou de novo") e a entrega; depois avanços e novidades lado a lado; lista vazia mostra uma frase curta ("Nenhuma entrega ou épico novo").
- Cabeçalho do bloco com a data da FUP anterior usada e o aviso "não vai para o report" (RN39).
- "Sem atualização no Notion desde a última FUP" aparece como o primeiro ponto de atenção, em destaque.
- Mostra os 4 primeiros pontos de atenção; havendo mais, um botão "Ver todos (+N)" abre o resto na própria tela.
- Primeira FUP do projeto no trimestre (RN37): o bloco mostra só "Primeira FUP deste projeto: sem comparação".
- Análise antiga, gerada antes da SPEC-037 (sem `comparacao`): sem o bloco, o resto da tela igual.
- **Ciclo fechado:** a tela de consulta, que hoje mostra só o link do Canva, passa a listar os projetos do ciclo, cada um com o mesmo bloco (só leitura, sem gerar ou aprovar), a partir da análise aprovada.
- Leitura do campo `comparacao` na busca do ciclo e montagem do bloco sem LLM (função testável, como a prévia).

**Não inclui:**
- Indicador na lista de projetos do ciclo (SPEC-040).
- Comparação no report do Canva (RN39); exportar a comparação; histórico de várias FUPs; editar o texto.

## 3. Regras de negócio
- RN37: qual é a FUP anterior (a data mostrada vem de `comparacao.fup_anterior`). RN39: a comparação fica só no app.

## 4. Fluxo esperado
1. O analista abre um projeto com análise gerada no ciclo.
2. Vê no topo o que mudou desde a última FUP, com os pontos de atenção primeiro.
3. Corrige o Notion e gera de novo, ou aprova.
4. Com o ciclo fechado, quem conduz a FUP abre o ciclo e lê o bloco de cada projeto antes da reunião.

## 5. Dados
- Lê `Analise.comparacao` (SPEC-037 e SPEC-038). Nenhum campo novo.

## 6. Critérios de aceite
- [x] [auto] Dada uma comparação com texto, quando o bloco é montado, então os pontos de atenção vêm antes de avanços e novidades, com "sem atualização" em primeiro, e a data da FUP anterior aparece.
- [x] [auto] Dada a primeira FUP, quando o bloco é montado, então ele traz só o aviso de primeira FUP.
- [x] [auto] Dada uma análise sem `comparacao`, quando a tela é montada, então não há bloco.
- [x] [auto] Dada uma comparação com 8 pontos de atenção, quando o bloco é montado, então 4 ficam visíveis e o botão mostra "Ver todos (+4)"; com 4 ou menos, não há botão.
- [ ] Dado um ciclo fechado com análises comparadas, quando a tela do ciclo fechado é aberta, então cada projeto mostra o bloco, sem botões de gerar ou aprovar.
- [x] No ciclo de teste de 17/12, cada um dos 4 projetos mostra o bloco como no mock (Cobrança com 4 pontos de atenção, Antifraude com "sem atualização" em primeiro).

## 7. Requisitos não funcionais
- Sem chamada de LLM e sem leitura do Notion ao abrir a tela. Legível no celular (blocos empilham).

## 8. Casos de borda
- Comparação com diferenças mas sem texto (geração antiga da SPEC-037): mostra só o cabeçalho e a data, sem listas.
- Tipo de ponto de atenção desconhecido: mostra o texto sem o rótulo do tipo.

## 9. Perguntas em aberto
N/A

_Registro:_
- Muitos pontos de atenção (o Antifraude tem 8) empurram a prévia para baixo. Recomendação: mostrar os 3 primeiros e um botão "Ver todos (+N)" que abre o resto na própria tela.
Resposta: mostrar os 4 primeiros,  e um botão "Ver todos (+N)" que abre o resto na própria tela.
Resolvido: seção 2 e seção 6.
- O ciclo já fechado (tela de consulta) também mostra o bloco? Recomendação: não nesta sprint; a feature fala da revisão antes de aprovar.
Resposta: (dada no chat em 16/12/2026) "pode mexer na feature" e "ok, então pode aprovar a spec 39"; FTE-014 atualizada no Notion.
Resolvido: seções 1, 2, 4 e 6.
