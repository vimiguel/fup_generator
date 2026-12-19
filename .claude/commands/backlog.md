---
description: Registra ou faz a triagem de bugs, melhorias e débitos técnicos (Backlog Tático)
argument-hint: [vazio = triagem | descrição do item a registrar]
---
Backlog Tático. Entrada: $ARGUMENTS

IDs: leia `.claude/notion.md` (banco Backlog Tático). Não pesquise o Notion.
Sem ferramentas do Notion: pare e avise.

## A. Com descrição → registrar um item
1. Classifique o **Tipo**:
   - **Bug:** o sistema faz algo diferente do que a spec ou as RN dizem.
   - **Melhoria:** funciona como especificado, mas pode ficar melhor para quem usa.
   - **Deb.Tec:** atalho técnico que vai custar caro depois (código duplicado, teste faltando, dependência velha), sem efeito visível hoje.
2. Sugira a **Prioridade** em 1 linha de justificativa: Crítica (impede o uso ou expõe dados) · Alta (atrapalha uso frequente) · Média · Baixa.
3. **Origem:** a spec em andamento (ex.: `SPEC-012`), ou o que eu disser (uso, revisão, feedback).
4. Mostre em até 6 linhas: título curto, Tipo, Prioridade, Origem, e o corpo nas seções 1 a 3 do modelo (O que acontece · O que deveria acontecer · Impacto). Aguarde meu ok.
5. Com o ok, crie a linha com Status `Novo`, usando o modelo do banco (seções 1 a 5). Sprint e Feature ficam vazios (quem decide sou eu). Responda com o ID gerado (`FUP-BKL-N`).

## B. Sem argumento → triagem (só leitura)
1. Leia os itens com Status `Novo` ou `Priorizado` (só as propriedades; o corpo só se a descrição for insuficiente).
2. Para cada item, recomende um caminho:
   - **Spec direta** (`/spec FUP-BKL-N`): Bug, Deb.Tec ou Melhoria pequena, sem regra de negócio nova, sem entidade/campo novo e sem mudar o escopo de uma feature;
   - **Feature:** a melhoria cria ou muda regra de negócio, entidade ou jornada. Eu crio a feature no Notion e ligo o item em "Feature";
   - **Descartar:** duplicado, já resolvido ou sem valor (diga o motivo).
3. Mostre uma tabela curta (ID · item · Tipo · Prioridade · caminho recomendado) ordenada por prioridade, e no máximo 3 itens que você atacaria primeiro.
4. Não grave nada. Mudar Status para `Priorizado`, preencher Sprint ou descartar é decisão minha no Notion.
