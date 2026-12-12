# SPEC-019: Ler o Notion no ciclo, guardar o pacote e avisar o que veio vazio

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-006
**Sprint:** 03
**Depende de:** SPEC-018, SPEC-016
**Referências:** RN01, RN03, RN19, RN29, D3, D6, D7, Miro (frame "Gerar a primeira análise para um projeto")

## 1. Objetivo
Como analista, quero que, ao escolher um projeto no ciclo, a aplicação leia o Notion e me avise o que veio vazio; como PMO, quero o pacote lido guardado, para saber com que informação a análise foi feita.

## 2. Escopo
**Inclui:**
- No painel do projeto, na tela do ciclo aberto: botão "Ler o Notion", com "Lendo o Notion…" enquanto lê.
- Usa o Trimestre do projeto que contém a data do ciclo (RN19) e o período da RN03.
- Guarda o pacote (SPEC-018) na Análise do projeto naquele ciclo, antes de qualquer LLM ("etapa de segurança" do Miro). Ler de novo substitui o pacote do rascunho (RN29).
- Mostra só os avisos dos campos vazios (resposta da feature), com o nome do campo e da tabela, para o analista corrigir o Notion.
- Enquanto o conteúdo estiver vazio, o projeto aparece no ciclo como "Notion lido, aguardando a geração" (no lugar de "Para revisar"); o fechamento do ciclo continua exigindo análise aprovada (D7).
- Migração: campo `pacote` da Análise, já previsto em `docs/entidades.md`.

**Não inclui:**
- Gerar o texto executivo (FTE-007) e aprovar (FTE-008).
- Tela com o pacote completo (a feature decidiu: só os avisos).
- Ler o Notion de projeto com análise aprovada naquele ciclo.

## 3. Regras de negócio
- RN01: o que veio vazio é sinalizado ao analista.
- RN03: período desde a data de aprovação (`aprovada_em`) da última análise aprovada do projeto até a geração; sem anterior, de segunda-feira da semana até a data da geração.
- RN19: usa o Trimestre que contém a data de referência do ciclo.
- RN29: gerar de novo substitui o rascunho; só a última versão é guardada.

## 4. Fluxo esperado
1. Analista abre o ciclo e clica num projeto.
2. Clica em "Ler o Notion"; vê "Lendo o Notion…".
3. O pacote é guardado; o painel mostra "Notion lido em <data>" e a lista do que veio vazio (ou "Nada vazio").
4. Corrige o Notion se quiser e lê de novo.

## 5. Dados
- Cria ou atualiza: Analise (projeto, ciclo, periodo_inicio, periodo_fim, pacote, status rascunho).
- Altera o schema: `pacote` (JSON) na Análise; `conteudo` passa a aceitar vazio até a geração (FTE-007).
- Lê: CicloFUP, ProjetoCiclo, TrimestreProjeto, Analise (última aprovada do projeto, RN03).

## 6. Critérios de aceite
- [x] [auto] Dado um projeto do ciclo sem análise, quando leio o Notion, então é criada 1 Análise rascunho com o pacote e o período.
- [x] [auto] Dado um rascunho com pacote, quando leio de novo, então o pacote é substituído e continua 1 Análise.
- [x] [auto] Dado uma Análise só com o pacote (conteúdo vazio), quando abro o ciclo, então o projeto aparece como "Notion lido, aguardando a geração" e o ciclo não pode ser fechado.
- [x] [auto] Dado uma análise aprovada do projeto em ciclo anterior, quando leio, então o período começa na data dessa aprovação; sem nenhuma, na segunda-feira da semana.
- [x] [auto] Dado projeto sem trimestre para a data, ciclo finalizado ou análise aprovada no ciclo, quando leio, então nada é gravado, com aviso.
- [x] [auto] Dado erro do Notion, quando leio, então nada é gravado e aparece o aviso de conexão.
- [x] Dado o Antifraude num ciclo de 2026 Q4, quando leio o Notion, então vejo "Notion lido" e os avisos esperados. _Conferido pela regra num ciclo temporário (status "Notion lido", 2 avisos: cards de teste sem Evolução); a tela não foi aberta no navegador._

## 7. Requisitos não funcionais
- Leitura de um projeto em poucos segundos; o botão fica travado enquanto lê.
- Gravação numa transação: ou pacote e período juntos, ou nada.

## 8. Casos de borda
- Duas leituras ao mesmo tempo do mesmo projeto no ciclo: fica 1 Análise, com a última leitura.
- Projeto em dois ciclos abertos: cada ciclo tem o seu pacote (RN12).

## 9. Perguntas em aberto
N/A

_Registro:_
- A Análise nasce como rascunho só com o pacote. Na lista do ciclo ela apareceria como "Para revisar" antes de existir texto. Recomendação: enquanto o conteúdo estiver vazio, mostrar "Notion lido, aguardando a geração" no lugar de "Para revisar"; o fechamento do ciclo continua exigindo análise aprovada.
Resposta: sim, seguiremos sua recomendação
Resolvido: seção 2 (novo item) e seção 6 (novo critério)
- RN03 diz "data da última análise aprovada". Vale a data de aprovação (`aprovada_em`) ou o fim do período dela? Recomendação: a data de aprovação.
Resposta: data de aprovação
Resolvido: seção 3 (RN03)
