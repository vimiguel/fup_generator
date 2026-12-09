# D2: Integrações isoladas em módulos (Notion, Anthropic, Canva)

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
A aplicação depende de três serviços externos que podem mudar ou ser trocados: Notion (fonte), Anthropic (LLM) e Canva (saída). O risco real de acoplamento está neles, não no banco.

## Decisão
Cada integração vive em um módulo próprio com uma interface simples; o restante da aplicação não conhece o fornecedor.

- `notion`: lê páginas e bancos e devolve dados já limpos.
- `llm`: recebe um JSON e devolve um JSON; modelo definido por variável de ambiente.
- `canva`: recebe a análise aprovada e devolve o link do design.

## Consequências
- Trocar o Canva por PPTX/PDF, ou incluir Monday/Google Docs na v1, mexe em um módulo só.
- Um pouco mais de estrutura inicial no código.
