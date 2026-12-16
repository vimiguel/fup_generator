# SPEC-038: Agente comparador

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-013
**Sprint:** 05
**Depende de:** SPEC-037 (e SPEC-036 para a data de julgamento)
**Referências:** RN01, RN29, RN39, RN40, D3, D11, D13, prompt `agente-comparador`

## 1. Objetivo
Como analista, quero um resumo do que avançou, do que pede atenção e do que é novo desde a última FUP, para chegar à reunião briefado e corrigir a documentação se algo estiver errado.

## 2. Escopo
**Inclui:**
- Novo agente comparador com o prompt `agente-comparador` (modelo pela variável `MODELO_AGENTE_COMPARADOR`, Sonnet; nome no `.env.example`, sem valor).
- Uma chamada por projeto, só quando há FUP anterior; recebe `data_referencia`, o conteúdo da FUP anterior, o conteúdo atual e as diferenças da SPEC-037.
- Roda depois do redator, em paralelo com o revisor; nova etapa visível "Comparando com a última FUP".
- Conferência sem LLM da resposta: JSON no formato do prompt; toda entrega citada existe na FUP anterior ou na atual; tipos de ponto de atenção só os da lista.
- Grava resumo, avanços, pontos de atenção e novidades em `comparacao.texto`, na mesma transação da análise; custo e tokens entram no custo da análise.
- Gerar de novo refaz a comparação (RN29).

**Não inclui:**
- Tela da comparação (FTE-014); comparação no Canva (RN39); editar o texto à mão.
- Revisor conferir a comparação (fora do MVP; a conferência sem LLM cobre entrega inventada).

## 3. Regras de negócio
- RN01: não inventa dado. RN39: só no app. RN40: julga pela data de referência. RN29: gerar de novo substitui.

## 4. Fluxo esperado
1. O analista gera a análise.
2. Depois do redator, se houver FUP anterior, o comparador escreve a comparação enquanto o revisor revisa.
3. A análise é gravada com conteúdo, revisão e comparação.

## 5. Dados
- Preenche `Analise.comparacao.texto` (campo da SPEC-037). Nenhum campo novo.

## 6. Critérios de aceite
- [x] [auto] Primeira FUP: o agente não é chamado.
- [x] [auto] Resposta fora do formato ou com entrega inexistente: a geração falha com mensagem clara, sem gravar texto parcial.
- [x] [auto] Entrada do agente leva a data de referência do ciclo e as diferenças.
- [x] Teste de ponta a ponta (base = ciclo de 16/12, ciclo novo com a foto da 2ª quinzena; feito em 16/12/2026 com ciclo de teste de 17/12): Onboarding com avanços; Cobrança com atenção (Retentativa replanejada de novo, Visa replanejada); App do Cliente com novidade (Lembrete de consulta) e atenção (Teleconsulta parada); Antifraude com "sem atualização" em primeiro.

## 7. Requisitos não funcionais
- Tempo: em paralelo com o revisor, dentro do limite da Vercel (D11).
- Custo: uma chamada Sonnet por projeto; texto fixo (prompt + base) em cache, como os outros agentes.

## 8. Casos de borda
- Nada mudou e houve atualização: listas vazias e resumo dizendo que não houve mudança relevante.
- Falha do agente comparador: a geração inteira falha (como hoje com os outros agentes), sem gravar a análise sem comparação.

## 9. Perguntas em aberto
N/A

_Registro:_
- O revisor deve conferir também a comparação? Recomendação: não no MVP; a conferência sem LLM do item 2 cobre o risco de inventar entrega.
Resposta: não no mvp
Resolvido: seção 2 (Não inclui)
- Se só o comparador falhar, a análise deve ser gravada sem comparação? Recomendação: não; falha a geração toda, mais simples e coerente com RN01.
Resposta: não, falha a geração toda
Resolvido: seção 8 e critério de aceite 2 (seção 6)
