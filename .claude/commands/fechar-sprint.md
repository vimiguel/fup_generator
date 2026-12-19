---
description: Fecha uma sprint conferindo features e specs
argument-hint: <número da sprint, ex: 3>
---
Feche a Sprint $ARGUMENTS.

IDs: leia `.claude/notion.md` (Roadmap, Features, Specs, Backlog Tático). Não pesquise o Notion.

## Passos
0. Sem ferramentas do Notion: pare e avise.
1. Leia a sprint no Roadmap (título começa com "Sprint $ARGUMENTS ") e a lista de Features. ID fora do padrão `FTE-NNN` ou inexistente no banco: liste como problema.
2. Para cada feature: leia o Status e as specs ligadas no banco Specs. Compare com o status do arquivo em `specs/` (o arquivo manda; divergência é problema a listar).
3. Aplique as regras:
   - spec não `implementada` → proponha `descartada` (banco e arquivo), pedindo o motivo em 1 linha;
   - todas as specs `implementada` ou `descartada`, com ao menos uma `implementada` → feature "Implementada";
   - senão, ou feature sem spec → "descartada da sprint" (pergunte se vai para outra sprint; se sim, ela mantém o ID e volta para "Em refinamento" ou "Pronta para Spec").
4. Backlog da sprint: leia os itens do Backlog Tático com Sprint = "Sprint $ARGUMENTS".
   - `Resolvido` ou `Descartado`: só liste;
   - spec ligada `implementada` mas item não `Resolvido`: proponha `Resolvido`;
   - demais: liste como "não fechou na sprint" (eu decido se tiro a sprint ou passo para a próxima; não mude a coluna Sprint).
   Itens resolvidos sem sprint não entram aqui: o backlog não depende de sprint.
5. Mostre uma tabela curta (Feature · specs · status atual → proposto), os itens do backlog, os problemas e 4 números: features planejadas, entregues, descartadas e itens de backlog resolvidos. Aguarde meu ok.
6. Com o ok, grave no Notion só o permitido: Status das linhas do banco Specs, Status das features e Status dos itens do backlog. Atualize os arquivos de spec descartados e `specs/README.md`.
7. Não mude o Status da sprint no Roadmap: diga o que sugerir (ex.: Completed) e eu atualizo.

Termine com o commit sugerido (`SPRINT-$ARGUMENTS: fechamento`), o lembrete de rodar `/sincronizar Roadmap` e até 3 aprendizados da sprint que podem virar melhoria do template (comando, regra ou convenção).
