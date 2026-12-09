# D10: Canva via app próprio no Canva Developers (prova de conceito na Sprint 00)

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
A prova de conceito anterior usou o conector do Canva dentro do Claude: provou o resultado, mas não o caminho que a aplicação vai usar. A aplicação na Vercel precisa de um app próprio no Canva Developers (Connect API, OAuth). A documentação do Canva indica que o Autofill passou a estar disponível também no plano Pro, mas há páginas que ainda citam só o Enterprise. Tabelas não funcionaram diretamente na prova anterior.

## Decisão
A geração do report usa um app próprio no Canva Developers com Autofill de brand template, validado por uma prova de conceito na Sprint 00 antes de qualquer tela.

- Critério da prova: a partir de um JSON fixo, gerar uma página do template FUP com cabeçalho, entregas em destaque, próximos passos e a tabela de entregas, e devolver o link do design.

## Consequências
- Se o Autofill falhar no plano Pro: plano B é gerar PPTX/PDF na aplicação e importar no Canva (Design Import API).
- Se tabelas não forem suportadas: tabela vira campos de texto por linha ou imagem gerada pela aplicação.

**Pendências:**
- Criar o app no Canva Developers e configurar OAuth.
- Publicar o template FUP como brand template com campos nomeados.
