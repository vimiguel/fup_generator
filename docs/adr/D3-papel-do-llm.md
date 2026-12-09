# D3: Papel do LLM: só redige, a aplicação copia os dados

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
O Miro coloca o LLM em etapas que são regras fixas (extrair o ID de um link, preencher o Canva). Isso gasta tokens e abre espaço para o LLM inventar dados.

## Decisão
Dado estruturado é copiado pela aplicação; o LLM só transforma texto tático em linguagem executiva.

- Aplicação (sem LLM): extrair IDs dos links, ler status, prazos, prioridades, stakeholders, montar a tabela de entregas, preencher o Canva.
- LLM: entregas em destaque, outras entregas, próximos passos, backlog e a narrativa da comparação.
- O LLM recebe um JSON já filtrado e enxuto, nunca a página bruta do Notion.
- A saída do LLM segue um formato fixo (JSON) espelhado nas seções do template do Canva.

Regras originadas: RN01, RN02.

## Consequências
- Menor custo de tokens e resultado previsível.
- A qualidade do texto depende do que o analista escreveu no Notion.
