# SPEC-022: Agente revisor e conferência final

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** rascunho
**Feature:** FTE-007
**Sprint:** 03
**Depende de:** SPEC-021
**Referências:** RN01, D3, D13, prompts "kb-revisao-da-fup"

## 1. Objetivo
Como analista, quero uma revisão crítica do texto gerado e uma conferência automática contra o Notion, para saber o que ajustar antes de aprovar e o que pode expor a área.

## 2. Escopo
**Inclui:**
- **Agente revisor** (variável própria; recomendado Sonnet 5.5 com raciocínio mais profundo), base no roteiro "Como revisar uma FUP": entrada = texto do redator + pacote. Saída fixa: ajustes por criticidade (alta, média, baixa) com o trecho, pontos que podem expor a área e o sinal "pronta para enviar" (sim/não).
- Checagens do revisor: tarefa no lugar de ação estratégica, texto prolixo, erro gramatical, destaque que não é destaque, pouco progresso, replanejamento mal explicado, área operacional demais. Sem checagens de layout.
- **Conferência sem LLM:** marca destaque ou próximo passo que cita entrega inexistente no pacote (citação sem fonte) e seções vazias (RN01).
- Resultado no formato do campo `revisao` da Análise (D13).
- Mesmo padrão da SPEC-021: peça separada, prompt de `prompts/`, modelo em variável, cache do texto fixo.

**Não inclui:**
- Reescrever o texto automaticamente a partir da revisão (fluxo com voltas, D13).
- Gravar e mostrar na tela (SPEC-023 e FTE-008).

## 3. Regras de negócio
- RN01: citação sem fonte e campo vazio são sinalizados.

## 4. Fluxo esperado
1. A aplicação manda o texto do redator e o pacote ao revisor.
2. Roda a conferência sem LLM.
3. Junta tudo no formato `revisao`.

## 5. Dados
- Lê: pacote e saída da SPEC-021. Não grava nada nesta spec.

## 6. Critérios de aceite
- [ ] [auto] Dado o modelo simulado, quando reviso, então recebo ajustes com criticidade, pontos de exposição e o sinal "pronta para enviar".
- [ ] [auto] Dado um destaque que cita uma entrega fora do pacote, quando confiro, então ele é marcado como citação sem fonte.
- [ ] [auto] Dado uma seção vazia (ex.: próximos passos), quando confiro, então ela aparece marcada.
- [ ] [auto] Dado uma saída do revisor fora do formato, quando reviso, então há 1 nova tentativa e, persistindo, um erro claro.
- [ ] Dado a análise gerada do Antifraude, quando reviso, então os ajustes fazem sentido para o PMO.

## 7. Requisitos não funcionais
- Testes sem internet (modelo simulado). Medir tokens e tempo na primeira rodada.

## 8. Casos de borda
- Revisor sem nenhum ajuste: lista vazia e "pronta para enviar" = sim.

## 9. Perguntas em aberto
- O prompt do revisor ainda não existe em "Prompts e KB". Recomendação: eu escrevo o rascunho a partir de "kb-revisao-da-fup"; você aprova no Notion e roda `/sincronizar prompts` antes do `/aprovar`.
Resposta: pode ser, seguiremos assim

- A conferência sem LLM marca "pronta para enviar" = não quando acha citação sem fonte, mesmo que o revisor diga sim? Recomendação: sim, a conferência prevalece.
Resposta: sim
