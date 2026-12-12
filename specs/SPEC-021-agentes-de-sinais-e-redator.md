# SPEC-021: Agentes de sinais e redator

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-007
**Sprint:** 03
**Depende de:** SPEC-020
**Referências:** RN01, RN22, RN23, RN28, D1, D3, D13, `prompts/agente-sinais.md`, `prompts/agente-redator.md`, `prompts/kb-contexto-e-estrutura-da-fup.md`

## 1. Objetivo
Como analista, quero que a análise executiva seja escrita a partir do Notion, com alertas de atraso sem replanejamento, replanejamento que passa do mês e entrega sem atualização; como PMO, quero cada agente com tarefa pequena e prompt versionado.

## 2. Escopo
**Inclui:**
- **Agente de sinais** (modelo da variável própria; recomendado Haiku 5.5): uma chamada por entrega, em paralelo. Entrada: a entrega e seus cards do período (JSON enxuto, D3). Saída fixa: o que foi feito, o que falta, motivo do status, alertas (RN22, RN23) e se é destaque ou outra entrega (RN28).
- **Agente redator** (variável própria; recomendado Sonnet 5.5): entrada = saídas dos sinais + cabeçalho + épicos do backlog. Saída fixa: destaques, outras entregas, próximos passos e descrição de cada épico do backlog, para C-levels. Com mais de 6 entregas, mais objetivo (RN28).
- Cada agente é uma peça separada em `lib/agentes`: entrada, saída (validada), prompt e modelo próprios (D13). Prompts lidos de `prompts/`; texto fixo com cache de prompt.
- SDK da Anthropic (D1). Variáveis de ambiente `ANTHROPIC_API_KEY`, `MODELO_AGENTE_SINAIS`, `MODELO_AGENTE_REDATOR` e `MODELO_AGENTE_REVISOR` (já no `.env.local`); entram no `.env.example`, sem valores.
- Saída inválida do modelo (fora do formato): uma nova tentativa; persistindo, erro claro, sem texto parcial.

**Não inclui:**
- Agente revisor e conferência (SPEC-022); botão e gravação (SPEC-023).
- Conversar com o LLM para ajustar o texto (Visão); LangChain (D13).
- Comparar com a análise anterior (Sprint 05).

## 3. Regras de negócio
- RN01: o LLM não inventa; o que não está no pacote não aparece.
- RN22: atraso e replanejamento partem do prazo da entrega (o replanejado, se houver).
- RN23: quem aponta atraso, replanejamento, entrega sem atualização, entregue sem data e épico sem início ou fim é o LLM.
- RN28: o agente julga o que é destaque; mais de 6 entregas, redator mais objetivo.

## 4. Fluxo esperado
1. A aplicação manda cada entrega ao agente de sinais, em paralelo.
2. Junta as saídas e manda ao redator, com cabeçalho e backlog.
3. Devolve destaques, outras entregas, próximos passos, backlog descrito e alertas; os alertas vão para `alertas` do `conteudo` v2, para a tela de revisão (FTE-008).

## 5. Dados
- Lê: pacote e parte estruturada (SPEC-020). Não grava nada nesta spec.

## 6. Critérios de aceite
- [x] [auto] Dado o modelo simulado, quando gero com 5 entregas, então o agente de sinais é chamado 5 vezes e o redator 1 vez, cada um com o seu modelo da variável de ambiente.
- [x] [auto] Dado uma saída do modelo fora do formato, quando gero, então há 1 nova tentativa e, persistindo, um erro claro.
- [x] [auto] Dado o modelo simulado, quando o redator devolve uma entrega que não está no pacote, então ela é recusada (RN01).
- [x] [auto] Dado a requisição montada, quando confiro, então o texto fixo do agente está marcado para cache e o pacote vai como JSON enxuto, sem a página bruta.
- [ ] Dado os 4 projetos de teste, quando gero com Sonnet e com Opus no redator, então o PMO compara lado a lado (D13). _Gerado em 12/12/2026 em `comparacao-redator.md` (fora do git): sinais com Haiku, redator com Sonnet e com Opus, nos 4 projetos; custo total < US$ 0,50. Aguarda a comparação do PMO._

## 7. Requisitos não funcionais
- Custo estimado ~US$ 0,13 por projeto (D13); medir tokens e tempo na primeira rodada.
- A chave nunca aparece em tela, log ou mensagem. Testes sem internet (modelo simulado).

## 8. Casos de borda
- Entrega sem nenhum card: o agente de sinais ainda roda e aponta "sem atualização" (RN23).
- Falha em uma entrega: a geração inteira falha com aviso (nada parcial).

## 9. Perguntas em aberto
N/A

_Registro:_
- Os prompts dos agentes de sinais e redator ainda não existem em "Prompts e KB", e as bases "kb-contexto…" e "kb-revisao…" ainda não chegaram a `prompts/`. Recomendação: eu escrevo um rascunho dos dois prompts; você aprova em "Prompts e KB" e roda `/sincronizar prompts` antes do `/aprovar`.
Resposta: sim, pode ser
Resolvido: prompts criados no Notion e sincronizados em `prompts/` (commit SYNC de 12/12/2026); citados nas Referências
- Nomes das variáveis: o `.env.local` já tem a chave e um modelo. Recomendação: `ANTHROPIC_API_KEY`, `MODELO_AGENTE_SINAIS`, `MODELO_AGENTE_REDATOR` e `MODELO_AGENTE_REVISOR`, ajustando ao nome que já existe.
Reposta: ok, ja salvei as variaveis aqui no projeto
Resolvido: seção 2 (variáveis de ambiente)
- Onde ficam os alertas? Recomendação: dentro do `conteudo` v2 (`alertas`), para a tela de revisão (FTE-008) mostrar.
Resposta: Concordo, seguiremos as recomendações
Resolvido: seção 4 (passo 3)
