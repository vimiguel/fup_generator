---
description: Copia do Notion para a pasta o que está aprovado (Notion decide, pasta executa)
argument-hint: [vazio = tudo que mudou | nome da página, ex: Regras]
---
Sincronize o Notion com a pasta. Escopo: $ARGUMENTS

Sentido único: Notion → pasta. Nunca escreva no Notion. Não altere código, banco, migrations nem `specs/`.

## Passos
0. Sem ferramentas do Notion: pare e avise. `.claude/notion.md` com `{{`: pare e peça o `/iniciar`.
1. Leia `.claude/notion.md` (IDs e destinos) e `docs/.sincronizacao.json` (data da última sincronização por destino; vazio = primeira vez).
2. Para cada item do mapa (ou só o pedido em $ARGUMENTS), verifique a data de última edição. Leia só o que mudou depois da última sincronização.
3. Filtre:
   - ADR: só "Aprovada" ou "Substituída" (esta com aviso no topo do arquivo). "Proposta" fica no Notion.
   - Artefatos e Prompts e KB: uma subpágina = um arquivo. Sem subpágina, não crie nem apague arquivo.
   - Roadmap: uma linha por sprint (Sprint · Objetivo · Features · Specs · Status), ordenada por Ordem.
   - Ignore texto cinza de instrução do template, comentários, discussões e a página "Arquivo".
   - Ignore os bancos Features e Specs: não vêm para a pasta.
4. Converta para Markdown simples, mantendo o formato atual de cada arquivo (ADR: Status · Contexto · Decisão · Consequências).
5. Proteção: se o arquivo da pasta tiver conteúdo que não existe no Notion, NÃO sobrescreva. Mostre o trecho e pergunte: levo para o Notion primeiro ou descarto?
6. Antes de gravar, mostre o resumo e aguarde meu ok:
   - arquivos alterados e, em 1 linha cada, o que mudou (ex.: "RN07 nova", "D4 aprovada");
   - conflitos do passo 5;
   - impacto: mudou Entidade → o schema do banco precisa de spec; mudou RN citada em spec `rascunho` ou `aprovada` → listar a spec; ADR de stack aprovada → lembrar de atualizar Stack e Comandos técnicos no `CLAUDE.md`.
7. Com o ok: grave os arquivos, atualize a tabela de `docs/adr/README.md` se houver ADR nova e atualize `docs/.sincronizacao.json`.
8. Termine com a mensagem de commit sugerida: `SYNC: <resumo curto>`.

Responda em linguagem de negócio, curto.
