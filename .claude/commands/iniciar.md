---
description: Liga a pasta a um projeto duplicado do template do Notion (rodar uma vez)
argument-hint: <link da página do projeto no Notion>
---
Inicie este projeto a partir da página do Notion: $ARGUMENTS

Objetivo: preencher `.claude/notion.md` e o topo do `CLAUDE.md` para que os outros comandos funcionem sem pesquisa.

## Passos
0. Sem ferramentas do Notion: pare e avise. Sem link em $ARGUMENTS: peça o link da página duplicada.
1. Se `.claude/notion.md` já tiver IDs (sem `{{`): pare e pergunte se é para refazer o mapa.
2. Trava contra template original: se o ID da página for `42bb4fdf253e80a49988c3ddb0d345c4`, pare. Esse é o template; é preciso duplicá-lo primeiro.
3. Leia só a página raiz (`notion-fetch`). Localize pelo título exato:
   - bancos: Roadmap, Features, Specs, Decisões (ADR), Tarefas do projeto, Documentos importantes (guarde o `collection://`);
   - páginas: Visão, Regras de negócio, Entidades e relacionamentos, Glossário, Artefatos, Prompts e KB.
   Título não encontrado ou duplicado: liste e pergunte. Não adivinhe.
   - No banco Documentos importantes, leia a linha "Repositório GitHub" e guarde a URL. Sem a linha ou com URL vazia: anote como pendência (bloqueia só o passo 7).
4. Confira o mínimo para começar (só leitura):
   - **Visão:** Objetivo, Problema, Público-alvo e Objetivos do MVP preenchidos (sem o texto cinza de instrução). Faltou algo: liste.
   - **Roadmap:** ao menos uma sprint com Ordem e Objetivo. Sugira que a primeira seja a "Sprint 0: Estrutura" se ela não existir.
5. Mostre, em até 12 linhas: o mapa encontrado, o que falta na Visão/Roadmap e o nome do projeto + objetivo em 2 linhas (tirados da Visão) para o topo do `CLAUDE.md`. Aguarde meu ok.
   - Visão sem Objetivo ou sem Objetivos do MVP é bloqueio: grave só o mapa e peça para completar antes do `/sincronizar`.
6. Com o ok:
   - grave `.claude/notion.md` (substitua todos os `{{...}}`, data de hoje);
   - no `CLAUDE.md`, substitua só `{{NOME_DO_PROJETO}}` e `{{OBJETIVO_EM_2_LINHAS}}`. Não mexa no resto.
7. Git, a partir da URL do repositório (passo 3). Primeiro só leitura: `git status` e `git remote -v`.
   - URL vazia: pare este passo e peça para criar o repositório no GitHub e colar o link no Notion.
   - Pasta sem git: proponha `git init -b main`, `git remote add origin <URL>` e o primeiro commit/push na `main` (`SETUP: estrutura inicial do template`). Aguarde ok.
   - Pasta com remoto diferente da URL do Notion: pare e mostre os dois. Não troque sozinho.
   - Remoto igual: siga sem comentar.
   - Não crie branches aqui: a branch de cada spec (`spec-NNN`) nasce no `/implementar`.
8. Termine com:
   - mensagem de commit sugerida: `SETUP: liga o projeto ao Notion`;
   - próximos passos: `/sincronizar` → preencher Stack e Comandos técnicos do `CLAUDE.md` via ADR de stack → primeira feature "Pronta para Spec" → `/spec FTE-001`.

Não escreva código nem nada no Notion.
