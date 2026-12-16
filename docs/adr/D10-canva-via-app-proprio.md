# D10: Canva via app próprio no Canva Developers (prova de conceito na Sprint 00)

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
A prova de conceito anterior usou o conector do Canva dentro do Claude: provou o resultado, mas não o caminho que a aplicação vai usar. A aplicação na Vercel precisa de um app próprio no Canva Developers (Connect API, OAuth). A documentação do Canva indica que o Autofill passou a estar disponível também no plano Pro, mas há páginas que ainda citam só o Enterprise. Tabelas não funcionaram diretamente na prova anterior.

## Decisão
A geração do report usa um app próprio no Canva Developers com Autofill a partir de um **design comum** (modelo "FUP template" com campos nomeados, `create_from_design`), não brand template. Validado pela prova de conceito da Sprint 00 (SPEC-005).

- Critério da prova: a partir de um JSON fixo, gerar uma página do template FUP com cabeçalho, entregas em destaque, próximos passos e a tabela de entregas, e devolver o link do design.

## Consequências
- Se o Autofill falhar no plano Pro: plano B é gerar PPTX/PDF na aplicação e importar no Canva (Design Import API).
- Se tabelas não forem suportadas: tabela vira campos de texto por linha ou imagem gerada pela aplicação.

**Resultado da prova (SPEC-005, 09/12/2026): segue com Autofill.**
- Autofill funcionou no plano Pro, a partir de design comum (sem brand template). Plano B não foi necessário.
- Tabela de entregas: grade de caixas de texto com 5 linhas (`E{n}_<COLUNA>`), porque tabela nativa não aceita campo.
- Cores condicionais (Prioridade e Status): selo de imagem pronto escolhido pela aplicação pelo valor (7 selos: Alta, Média, Baixa, Entregue, Em andamento, Backlog, vazio).
- Limites de caracteres observados (viram regra para o texto da IA): nome do projeto ~20, entrega ~32.
- Detalhes em `scripts/prova-canva/RESULTADO.md`.

**Pendências:**
- ~~Criar o app no Canva Developers e configurar OAuth.~~ Feito na SPEC-005.
- ~~Publicar o template FUP como brand template com campos nomeados.~~ Substituído: modelo é design comum com campos nomeados.
- Sprint 04: guardar o token do Canva em produção e decidir a linha do tempo dos épicos (ver página da Sprint 04).
