---
description: Deriva uma ou mais specs a partir de uma feature do Notion
argument-hint: FTE-NNN
---
Derive as specs da feature: $ARGUMENTS

IDs: leia `.claude/notion.md` (bancos Features e Specs). Não pesquise o Notion.

## Passos
0. Sem ferramentas do Notion: pare e avise. Argumento que não é `FTE-NNN`: pare e peça o ID (toda spec nova nasce de uma feature).
1. Ache a feature no banco Features (título começa com `$ARGUMENTS-`) e leia só esse card.
2. **Portão de governança:**
   - Status diferente de "Pronta para Spec": pare e diga o status atual.
   - Seção 9 (Riscos e dúvidas) com dúvida não resolvida que afeta escopo: pare e liste.
   - A feature está na lista "Features" de alguma sprint do Roadmap? Se não, avise (não bloqueia).
3. **Miro (opcional)**, pela propriedade "Link miro" do card:
   - vazia: siga sem comentar;
   - preenchida: extraia o ID de `moveToWidget` e leia só esse frame (`canvas_read_as_svg` com `widget_ids`). Sem ferramentas do Miro ou link inválido: pare e avise;
   - compare com as seções 4, 5, 6 e 7 da feature e com as RN/ADR vigentes; mostre em até 5 linhas o que bate, o que falta e as contradições;
   - contradição grave (muda escopo, ator, regra ou dado): pare e recomende voltar a feature para "Em refinamento";
   - contradição leve (texto, nome, ordem de tela): siga e registre em "Perguntas em aberto" da spec.
4. Leia `specs/templates/spec-template.md`, `specs/README.md` (próximo número) e só o necessário de `docs/` (RN, entidades e ADR citados na feature).
5. Proponha a quebra: uma spec por história de usuário que pode ser entregue e testada sozinha (seção 4). Mostre em até 8 linhas: SPEC-NNN, título, histórias cobertas, dependências. Aguarde meu ok.
6. Com o ok, escreva cada spec em `specs/SPEC-NNN-slug.md`, status `rascunho`, campo **Feature:** `$ARGUMENTS`:
   - seção 1 vem das histórias; "Não inclui" vem da seção 7 da feature; restrições da seção 8;
   - cite RN e D existentes. Regra nova entra na seção 3 marcada como **proposta** (próximo número de RN);
   - o que a feature e os docs não respondem vai para a seção 9, com sua recomendação. Não invente regra de negócio;
   - adicione a linha no índice de `specs/README.md`.
7. Notion (após ok): crie uma linha por spec no banco Specs (Spec = `SPEC-NNN-slug`, Status = `rascunho`, Feature = o card). Nada mais.
8. Não escreva código.

Ao final, em até 6 linhas: specs criadas, decisões que você tomou, perguntas em aberto e riscos. Lembre-me de colocar os IDs na propriedade "Specs" da sprint no Roadmap e de responder a seção 9 antes do `/aprovar`.
