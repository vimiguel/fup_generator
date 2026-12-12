# D13: Análise executiva por agentes, com um modelo por agente

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 12/12/2026 · **Substitui:** complementa D3

> Decidida pelo PMO em 12/12/2026, durante o refinamento da Sprint 03 (FTE-007 e FTE-008).

## Contexto
Um único prompt com toda a análise concentra responsabilidade, gasta muitos tokens e fica difícil de ajustar. Parte do report segue regras fixas (ordem do quadro, linha do tempo dos épicos), e parte exige julgamento e redação para um público de C-levels.

## Decisão
- **Aplicação, sem LLM:** cabeçalho, roadmap (barras pelo Prazo de-até, em cascata, com a posição de hoje), quadro de entregas ordenado, lista do backlog, links e conferência final (citação sem fonte e campos vazios).
- **Agente de sinais** (Claude Haiku 5.5, uma chamada por entrega, em paralelo): o que foi feito, o que falta, motivo do status, alertas e se é destaque ou outra entrega.
- **Agente redator** (Claude Sonnet 5.5): destaques, outras entregas, próximos passos e descrição do backlog, em JSON no formato do Canva.
- **Agente revisor** (Claude Sonnet 5.5, raciocínio mais profundo): ajustes por criticidade, pontos que podem expor a área e sinal de "pronta para enviar".
- SDK da Anthropic (D1), sem framework de orquestração. Cada agente é uma peça separada, com entrada, saída, prompt e modelo próprios.
- O modelo de cada agente fica numa variável de ambiente própria; trocar de modelo é configuração.
- O texto fixo de cada agente usa cache de prompt.
- Prompts vivem em "Prompts e KB" e chegam à pasta pelo `/sincronizar`.

## Consequências
- Custo estimado de cerca de US$ 0,13 por projeto por FUP (cerca de US$ 0,25 com Claude Opus 5.5 no redator e no revisor).
- Na primeira rodada, a análise dos 4 projetos de teste é gerada com Sonnet e com Opus no redator, para comparação lado a lado. Se Sonnet empatar, fica Sonnet.
- O teto de tokens por análise é fixado depois da medição dessa primeira rodada.
- Tempo total precisa caber no limite da Vercel (D11): entregas em paralelo e progresso na tela.

_Alternativas descartadas:_ um único prompt para toda a análise (caro e difícil de corrigir); LangChain ou framework semelhante agora (dependência grande sem necessidade atual; reavaliar com ADR própria quando houver vários provedores de IA, fluxos com voltas ou necessidade de rastrear cada chamada).
