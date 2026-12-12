# SPEC-023: Gerar a análise no ciclo

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** rascunho
**Feature:** FTE-007
**Sprint:** 03
**Depende de:** SPEC-022
**Referências:** RN01, RN19, RN29, D7, D11, D13, Miro (frame "Gerar a primeira análise para um projeto")

## 1. Objetivo
Como analista, quero gerar a análise executiva do projeto no ciclo com um clique, acompanhando as etapas, para receber um rascunho pronto para revisar.

## 2. Escopo
**Inclui:**
- No painel do projeto do ciclo aberto, com o Notion lido: botão "Gerar análise".
- Junta as etapas: dados estruturados (SPEC-020), sinais e redator (SPEC-021), revisor e conferência (SPEC-022).
- Progresso por etapas na tela: "Montando os dados", "Analisando as entregas", "Escrevendo", "Revisando" (resposta da feature: barras ou etapas).
- Grava `conteudo` (v2) e `revisao` no rascunho, numa transação; o projeto passa a "Para revisar". Gerar de novo substitui o rascunho (RN29).
- Erro em qualquer etapa: nada é gravado e aparece o aviso; o pacote continua guardado.
- Registro de tokens e tempo de cada etapa (para fixar o teto, D13).

**Não inclui:**
- Tela de revisão com o conteúdo e aprovar (FTE-008).
- Ler o Notion de novo junto com a geração (o analista lê antes, SPEC-019).

## 3. Regras de negócio
- RN01: falha sem texto parcial.
- RN19: usa o trimestre do ciclo (já no pacote).
- RN29: gerar de novo substitui o rascunho.

## 4. Fluxo esperado
1. Analista abre o projeto com "Notion lido" e clica em "Gerar análise".
2. Vê as etapas avançando.
3. Ao fim, o projeto aparece como "Para revisar".

## 5. Dados
- Atualiza: Analise (conteudo, revisao, versao_formato) do rascunho do projeto no ciclo.
- Altera o schema: campo `revisao` (JSON) da Análise, já previsto em `docs/entidades.md`.

## 6. Critérios de aceite
- [ ] [auto] Dado um rascunho só com o pacote e o modelo simulado, quando gero, então o rascunho ganha `conteudo` e `revisao` e o projeto passa a "Para revisar".
- [ ] [auto] Dado um rascunho já gerado, quando gero de novo, então o conteúdo é substituído e continua 1 Análise.
- [ ] [auto] Dado falha de um agente, quando gero, então nada muda no rascunho e aparece o aviso.
- [ ] [auto] Dado projeto sem pacote, ciclo finalizado ou análise aprovada, quando gero, então nada é gravado, com aviso.
- [ ] Dado o Antifraude com Notion lido, quando gero, então vejo as etapas e, ao fim, "Para revisar"; tempo e tokens ficam registrados.

## 7. Requisitos não funcionais
- Tempo total dentro do limite da Vercel (D11); entregas em paralelo.
- Botão travado enquanto gera.

## 8. Casos de borda
- Dois cliques ao mesmo tempo: uma geração por vez por projeto no ciclo.
- O analista fecha a tela no meio: a geração termina ou falha sem deixar texto parcial.

## 9. Perguntas em aberto
- O limite de tempo da Vercel no plano atual (D11) não está nos docs. Recomendação: medir na primeira rodada; se passar, dividir a geração em etapas chamadas pela tela.
Resposta: sim, seguiremos a recomendação

- Onde registrar tokens e tempo? Recomendação: dentro do `revisao` (campo `custo`), sem tabela nova.
Resposta: aceito, seguiremos assim
