# SPEC-044: Entregas já comunicadas saem da FUP

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Origem:** FTE-017
**Sprint:** — (a FTE-017 não está em nenhuma sprint do Roadmap)
**Depende de:** SPEC-037, SPEC-039
**Referências:** RN21, RN33, RN37, RN38, RN39, RN41, RN46, RN47, D3

## 1. Objetivo
Como analista, quero que entregas já comunicadas saiam da FUP e que toda conclusão apareça pelo menos uma vez, para o report não repetir nem omitir entregas.
Como analista, quero ver quais entregas saíram e por quê, para conferir que nada foi retirado por engano.

## 2. Escopo
**Inclui:**
- Ao ler o Notion no ciclo, a aplicação identifica as entregas já comunicadas (RN46), olhando todas as FUPs finalizadas do projeto no trimestre, não só a última.
- Entrega já comunicada que continua Entregue não entra na análise nem no report, mesmo com card no período.
- Entrega Entregue que apareceu com outro status numa FUP finalizada do trimestre entra, mesmo sem card no período (RN47). A que nunca apareceu só entra com card, como hoje.
- O bloco "O que mudou desde a última FUP" mostra ao analista a lista das entregas que saíram por já terem sido comunicadas, na revisão da análise e na tela de ciclo fechado.
- Na comparação com a FUP anterior, essas entregas não contam como "entregas que saíram".

**Não inclui:**
- Alerta de entrega reaberta e prompt do comparador (SPEC-045).
- Alterar o Notion dos projetos ou FUPs já fechadas.
- Mostrar a lista no report do Canva.
- Levar o histórico de um trimestre para o outro (RN38).
- Recalcular análises em rascunho geradas antes desta mudança: a regra vale quando o Notion for lido de novo.

## 3. Regras de negócio
- RN46: o que é "já comunicada" e a saída das FUPs seguintes.
- RN47: a conclusão de uma entrega que já apareceu numa FUP é comunicada, mesmo sem card. Complementa a RN21.
- RN37 e RN38: só contam ciclos finalizados, dentro do mesmo trimestre.
- RN39: a lista fica só no app.
- D3: quem decide é a aplicação, sem LLM.

## 4. Fluxo esperado
1. O analista abre um ciclo e gera a análise de um projeto que já teve FUP no trimestre.
2. A aplicação lê o Notion, retira as entregas já comunicadas e inclui as conclusões de entregas que já apareceram com outro status.
3. Na revisão, dentro do bloco "O que mudou desde a última FUP", o analista vê "Já comunicadas como entregues, fora desta FUP" com o nome de cada entrega.
4. O report do Canva sai sem essas entregas.

## 5. Dados
- Lê as Análises aprovadas de Ciclos de FUP finalizados do projeto no trimestre (`pacote`: nome e status de cada entrega).
- Grava a lista do que saiu dentro do `pacote` da Análise. Sem campo novo no banco e sem migração.

## 6. Critérios de aceite
- [x] [auto] Dada uma entrega Entregue na última FUP finalizada em que apareceu, quando o Notion é lido com card novo dela, então ela não entra na análise e aparece na lista do que saiu.
- [x] [auto] Dada uma entrega comunicada na FUP 1 e ausente da FUP 2, quando a FUP 3 é gerada, então ela continua fora.
- [x] [auto] Dada uma entrega Em andamento na FUP anterior e agora Entregue sem card, quando o Notion é lido, então ela entra na análise.
- [x] [auto] Dada uma entrega Entregue sem card que nunca apareceu numa FUP finalizada do trimestre, quando o Notion é lido, na primeira FUP ou nas seguintes, então ela não entra, como hoje.
- [x] [auto] Dada uma entrega Entregue só em ciclo aberto ou em outro trimestre, quando o Notion é lido, então ela não é tratada como já comunicada.
- [x] [auto] Dada uma entrega já comunicada que mudou de status, quando o Notion é lido, então ela entra na análise.
- [x] [auto] Dada uma entrega retirada por já ter sido comunicada, quando a comparação é calculada, então ela não está em "entregas que saíram".
- [x] Dada uma análise com entregas retiradas, quando o analista abre a revisão ou a tela de ciclo fechado, então vê a lista dentro do bloco "O que mudou desde a última FUP"; sem entregas retiradas, a lista não aparece.

## 7. Requisitos não funcionais
- Sem chamada de IA nova. O custo tende a cair, porque menos entregas passam pelos agentes.

## 8. Casos de borda
- Entrega renomeada no Notion: tratada como nova (RN46).
- Entrega retirada com dado faltando no Notion: não gera aviso de campo vazio.
- Só houve edição em entrega já comunicada: o projeto não é marcado como "sem atualização no Notion", porque houve edição.
- Mais de 10 entregas depois da RN47: vale a RN33 (o report não é gerado e o analista é avisado).
- Análise antiga ou em rascunho, sem a lista gravada: a tela abre normalmente, sem a lista.

## 9. Perguntas em aberto
N/A

_Registro:_
- **Onde mostrar a lista do que saiu?** Recomendação: dentro do bloco "O que mudou desde a última FUP", que já fica só no app e também aparece na tela de ciclo fechado.
Resposta: isso mesmo, colocar dentro de "o que mudou"
Resolvido: seções 2, 4 e 6.

- **O que fazer com análises em rascunho, geradas antes desta mudança?** Recomendação: não mexer nelas. A regra vale quando o Notion for lido de novo.
Resposta: podemos seguir a recomendação
Resolvido: seções 2 (Não inclui) e 8.

## 10. Ajustes durante a implementação
- RN47 ajustada: conclusão sem card só entra se a entrega já apareceu numa FUP do trimestre · na redação anterior, todas as entregas antigas entrariam de uma vez na segunda FUP · ok do PMO em 29/12/2026.
- Bug corrigido na tela do ciclo: análise pronta para revisar mostrava também "Análise ainda não gerada" · confundia o analista · ok do PMO em 29/12/2026.
