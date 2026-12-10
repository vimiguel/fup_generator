# SPEC-012: Telas do ciclo de FUP

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-003
**Sprint:** 02
**Depende de:** SPEC-010
**Referências:** RN11, RN12, D7, entidades (CicloFUP, Analise), Miro "Selecionar os projetos" e "Gerar fup", mock "Aplicação" (https://claude.ai/artifact/3AgJj1sfWVpx4W9WWcG387)

## 1. Objetivo
Como analista, quero selecionar os projetos de um ciclo de FUP, abrir cada análise num painel grande vendo primeiro o que mudou, aprovar ou pedir para refazer, e fechar o ciclo quando todas estiverem aprovadas, para que só conteúdo revisado vá para o report.

## 2. Escopo
**Inclui:**
- **Ciclos de FUP** (substitui o "Em breve"): ciclos abertos e finalizados de exemplo, com quantas análises aprovadas; ações Novo ciclo, abrir ciclo e "Abrir no Canva" (só visual) no finalizado.
- **Novo ciclo:** data de referência e cartões dos projetos reais cadastrados, só leitura (nome, descrição, último ciclo de FUP = "Nenhum" até existir ciclo gravado) para marcar; "Iniciar ciclo" só com ao menos um marcado.
- **Revisar análises:** à esquerda, os projetos do ciclo com selo de status; ao clicar, painel grande com "O que mudou desde a última FUP" no topo e o conteúdo da próxima FUP (destaques, entregas, próximos passos, backlog); barra de progresso "N de M aprovadas".
- Ações no painel: Aprovar; Refazer (mostra "Gerando…" por alguns segundos e volta a "Para revisar"); Desfazer aprovação no painel da análise aprovada (RN11).
- **Fechar ciclo e gerar report:** ativo só com todas aprovadas; leva à tela **Ciclo fechado** com "Abrir no Canva" (só visual) e "Voltar aos ciclos".
- Aviso visível de "exemplo" em todas essas telas.

**Não inclui:**
- Ler o Notion e gerar a análise com IA (Sprint 03); gerar o report no Canva (Sprint 04); comparar com a análise anterior (Sprint 05).
- Editar o texto da análise ou conversar com a IA (fora do MVP).
- Gravar ciclos ou análises no banco: nesta sprint tudo fica só na tela.

## 3. Regras de negócio
- D7 (Entidades): um ciclo só é finalizado com todos os projetos com análise aprovada; no máximo uma aprovada por projeto no ciclo.
- RN11: desfazer a aprovação volta a análise para "Para revisar"; ciclo finalizado não é reaberto.
- RN12: um projeto pode estar em mais de um ciclo aberto.
- "Gerando…" é só estado visual; status da análise: rascunho ("Para revisar"), aprovada (PMO, FTE-003).

## 4. Fluxo esperado
1. Ciclos de FUP → Novo ciclo → informa a data, marca projetos → Iniciar ciclo.
2. Revisar análises: cada projeto aparece "Gerando…" e depois "Para revisar".
3. Clica num projeto → lê "O que mudou" e o conteúdo → Aprovar, ou Refazer.
4. Repete até todos aprovados → Fechar ciclo e gerar report → Ciclo fechado.

## 5. Dados
- Nenhuma gravação. Ciclos, análises e seus textos são dados de exemplo fixos no código, com as seções do `conteudo` da Análise (D7).
- Projetos de Novo ciclo: lidos do cadastro de Projetos, só leitura.

## 6. Critérios de aceite
- [x] [auto] Dado um ciclo com análises, quando nem todas estão aprovadas, então fechar o ciclo não é permitido; com todas aprovadas, é.
- [x] [auto] Dado uma análise aprovada num ciclo aberto, quando desfaço a aprovação, então ela volta para "Para revisar"; num ciclo finalizado, não é possível.
- [x] Dado Novo ciclo, quando nenhum projeto está marcado, então "Iniciar ciclo" fica desabilitado.
- [x] Dado o ciclo iniciado, quando clico num projeto, então o painel abre com "O que mudou" antes do conteúdo da próxima FUP.
- [x] Dado "Refazer", quando clico, então o projeto mostra "Gerando…" e depois volta a "Para revisar".
- [x] Dado todas aprovadas, quando clico em "Fechar ciclo e gerar report", então vejo "Ciclo fechado".
- [x] Dado qualquer tela do ciclo, quando a abro, então vejo o aviso de "exemplo".

## 7. Requisitos não funcionais
- Só componentes e valores da SPEC-010. Painel e lista não quebram em tela estreita (lista vai para cima do painel).
- Sem chamada ao Notion, à IA ou ao Canva; sem biblioteca nova.

## 8. Casos de borda
- Recarregar a página: o ciclo de exemplo volta ao início (aceito nesta sprint).
- Fechar o painel sem decidir: a análise continua "Para revisar".
- Refazer em vários projetos ao mesmo tempo: cada um mostra "Gerando…" sozinho.

## 9. Perguntas em aberto
N/A
