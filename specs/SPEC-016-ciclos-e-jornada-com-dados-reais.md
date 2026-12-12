# SPEC-016: Ciclos e jornada com dados reais

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-005
**Sprint:** 03
**Depende de:** SPEC-015
**Referências:** RN11, RN12, RN19, D7

## 1. Objetivo
Como analista, quero ver os ciclos gravados e, em cada ciclo, só os projetos escolhidos com o status da análise de cada um, e fechar o ciclo quando todas as análises estiverem aprovadas.

## 2. Escopo
**Inclui:**
- **Ciclos de FUP** lidos do banco, abertos primeiro e depois finalizados, do mais recente para o mais antigo: data de referência, "N de M aprovadas" e abrir ciclo.
- **Tela do ciclo** (a de Revisar análises da SPEC-012, sem mudar o design): à esquerda só os Projetos do ciclo, cada um com o trimestre usado (RN19) e o status: "Análise não gerada", "Para revisar" (rascunho) ou "Aprovada".
- Painel do projeto sem análise: "Análise ainda não gerada" no lugar do conteúdo.
- **Fechar ciclo e gerar report:** ativo só com todos os projetos do ciclo com análise aprovada (D7); grava status finalizado e data de finalização e leva à tela Ciclo fechado ("Abrir no Canva" segue só visual).
- Saem já os dados de exemplo e o aviso de "exemplo" dessas telas, mesmo que nenhum ciclo real possa ser fechado até a FTE-008; a jornada completa (fechar com todas aprovadas) é coberta por testes automáticos com análises gravadas.

**Não inclui:**
- Gerar ou refazer a análise (FTE-006 e FTE-007).
- Aprovar e desfazer aprovação com dados reais (FTE-008): sem análise gerada, esses botões não aparecem.
- Link do Canva (Sprint 04).

## 3. Regras de negócio
- D7: o ciclo só é finalizado quando todos os seus Projetos do ciclo têm uma Análise aprovada.
- RN11: ciclo finalizado não é reaberto.
- RN12: o mesmo projeto pode aparecer em ciclos abertos diferentes, cada um com a sua análise.

## 4. Fluxo esperado
1. Ciclos de FUP → vê os ciclos gravados → abre um.
2. Vê só os projetos do ciclo com o status de cada análise.
3. Com todas aprovadas, clica em Fechar ciclo e gerar report → Ciclo fechado.

## 5. Dados
- Lê: CicloFUP, ProjetoCiclo, Projeto, TrimestreProjeto, Analise (status).
- Altera: CicloFUP.status e finalizado_em ao fechar.

## 6. Critérios de aceite
- [x] [auto] Dado um ciclo com 2 projetos e 1 análise aprovada, quando tento fechar, então não é permitido; com as 2 aprovadas, é.
- [x] [auto] Dado um ciclo com um projeto sem análise, quando tento fechar, então não é permitido.
- [x] [auto] Dado um ciclo finalizado, quando tento fechar de novo, então nada muda.
- [x] [auto] Dado um projeto em dois ciclos, quando leio cada ciclo, então cada um mostra só a sua análise (RN12).
- [x] [auto] Dado ciclos abertos e finalizados, quando listo, então os abertos vêm primeiro, do mais recente para o mais antigo.
- [x] Dado um ciclo novo, quando o abro, então vejo só os projetos escolhidos com "Análise não gerada". _(Coberto pela leitura do ciclo e pela regra de status nos testes; a tela não foi aberta no navegador.)_
- [x] Dado as telas do ciclo, quando as abro, então não há mais dados nem aviso de exemplo. _(Arquivo de exemplos e aviso removidos do código; a tela não foi aberta no navegador.)_

## 7. Requisitos não funcionais
- A regra de fechamento é conferida no servidor, não só no botão.

## 8. Casos de borda
- Nenhum ciclo gravado: a tela mostra o vazio com "Novo ciclo".
- Ciclo inexistente na URL: volta para a lista com aviso.
- Projeto do ciclo cujo trimestre foi apagado ou mudou: mostra o aviso "Sem trimestre para a data do ciclo".

## 9. Perguntas em aberto
N/A

_Registro:_
- Com dados reais, nenhum ciclo poderá ser fechado até a FTE-008 aprovar análises. Os dados de exemplo saem já nesta spec? Recomendação: sim, sair agora; a jornada completa é testada com análises gravadas nos testes automáticos.
Resposta: sim, sair agora
Resolvido: seção 2 (Inclui)
