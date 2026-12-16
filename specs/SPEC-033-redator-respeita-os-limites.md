# SPEC-033: Redator respeita os limites do Canva (links pelo nome e nomes de entrega longos)

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-011
**Sprint:** 04
**Depende de:** SPEC-030 (modelo v2)
**Referências:** RN01, RN02, RN28, RN36, D3, D13, D15 (proposta, no Notion)

## 1. Objetivo
Como analista, quero que a análise já saia no tamanho certo para o Canva e, quando a correção automática não resolver, saber exatamente qual campo passou do limite, para não ter retrabalho nessa etapa.

## 2. Escopo
**Inclui:**
- Medir no modelo v2 o limite de caracteres **por item** de cada campo escrito pelo redator: título e descrição de destaque, linha de outra entrega, título e descrição de próximo passo, descrição do backlog. Também o máximo de itens que cabe em cada bloco. Medição com as análises reais dos 4 projetos de teste.
- Os limites ficam num lugar só no código (`lib/canva`), citando a RN36.
- O redator recebe os limites no prompt (texto novo aprovado no Notion, Prompts e KB, e trazido por `/sincronizar`).
- Depois do redator, a aplicação confere o tamanho de cada item, sem IA.
- Item acima do limite: o redator reescreve só aquele item, uma vez, automaticamente, mantendo os fatos (RN01).
- Ainda acima: a geração da análise é bloqueada (nada é salvo) e a tela do ciclo diz o projeto, o campo, o item e o tamanho (ex.: "Destaque 2, descrição: 260 de 220 caracteres").
- **Links pelo nome:** no bloco Links da página, cada link aparece só pelo nome (ex.: "Roadmap"), uma linha por link, com o endereço embutido e clicável. O preenchimento escreve os nomes e a edição do Canva (D15, etapa 2) aplica o endereço em cada nome. Se o Canva não aceitar link em parte de um texto, o modelo v2 passa a ter uma caixa por link.
- **Nomes de entrega longos:** nome acima de 32 caracteres tem a fonte da sua célula reduzida de 9 para 7 e ocupa 2 linhas dentro da própria linha do quadro, sem invadir a de baixo e sem cortar texto. O aviso da revisão (SPEC-031) passa a valer só para o nome que não cabe nem assim.
- _Ajustes na implementação (15/12/2026):_ limites medidos nas caixas do modelo v2 (fonte 8, ~11 px por linha) e na página do Antifraude, em `lib/canva/limites.ts`: destaques até 3 (título 50, descrição 140); outras entregas até 4 (75); próximos passos até 4 (título 30, descrição 60); descrição do backlog 60. O Canva aplica link à caixa inteira: na montagem, cada link ganha a sua caixa de texto (sem mudar o modelo). Nome de entrega longo: a fonte da célula vai para 8 pela edição (equivale a ~7 no editor do Canva, que mostra 9 para o 11 da edição; a edição só aceita tamanho inteiro e 9 já invadiria a linha de baixo). O aviso da revisão passa a valer acima de 90 caracteres. Os limites vão ao redator na entrada (`limites`); a linha antiga do prompt ("limites sugeridos") precisa ser trocada no Notion.

**Não inclui:**
- Mudar o texto de nomes de entrega, épico e projeto (vêm do Notion, RN02).
- Editar texto no app. Cortar texto.

## 3. Regras de negócio
- RN01 e D3: o LLM só redige; não inventa nem tira fatos para encurtar.
- RN28: com mais de 6 entregas, destaques mais objetivos.
- RN36: cada item escrito pelo redator respeita o limite de caracteres do seu campo no modelo da FUP (números medidos nesta spec). Acima do limite, o item é reescrito uma vez; se ainda passar, a análise não é gerada e o analista vê qual campo passou.
- D13: prompts aprovados no Notion; no máximo uma reescrita extra por item.

## 4. Fluxo esperado
1. O analista gera a análise do projeto, como hoje.
2. O redator escreve já com os limites no prompt.
3. A aplicação confere os tamanhos. Item que passou é reescrito uma vez.
4. Tudo dentro do limite: a análise é salva como rascunho. Ainda acima: a geração falha com a mensagem do campo e do tamanho.

## 5. Dados
- Lê e grava `Analise.conteudo` (v2), sem campo novo.

## 6. Critérios de aceite
- [x] [auto] Dado um destaque com descrição acima do limite, então a conferência aponta o campo, o item e o tamanho.
- [x] [auto] Dado um item acima do limite, quando o redator reescreve e o texto novo cabe, então a análise é salva com o texto novo, e só aquele item foi reescrito.
- [x] [auto] Dado um item que continua acima do limite depois da reescrita, então a análise não é salva e a mensagem diz campo, item e tamanho.
- [x] [auto] Dado um texto dentro do limite, então nada é reescrito (nenhuma chamada extra ao redator).
- [x] [auto] Dados os links da análise, então o bloco Links recebe só os nomes, um por linha, e a edição aplica a cada nome o seu endereço.
- [x] Dada a página do Antifraude, quando gerada, então cada link ocupa uma linha, abre o endereço certo ao clicar no Canva e o bloco não estoura. _Conferido em 15/12/2026: https://www.canva.com/design/DAHd2fTUFEA/edit (4 links, um por linha, cada um com o seu endereço)._
- [x] [auto] Dada uma entrega com nome acima de 32 caracteres, então a edição reduz a fonte só daquela célula e a posiciona dentro da linha.
- [x] Dada a Cobrança Recorrente (4 nomes longos), quando a página é gerada, então cada nome cabe na sua linha do quadro, sem invadir a de baixo. _Conferido em 15/12/2026: https://www.canva.com/design/DAHd2XZgWEU/edit_
- [x] Dadas as análises dos 4 projetos de teste geradas de novo, então nenhum bloco da página no Canva estoura e nenhum texto é cortado. _Conferido em 15/12/2026 com o ciclo de teste "FUP de 15/12/2026" (banco development), gerado com a semana de 7 a 12/12 para ter texto cheio: o redator respeitou os limites na 1ª escrita nos 4 projetos (até 4 próximos passos e 3 destaques). Antifraude https://www.canva.com/design/DAHd2Y0RuYY/edit · App do Cliente https://www.canva.com/design/DAHd2VEXeCU/edit · Cobrança https://www.canva.com/design/DAHd2brxW2o/edit · Onboarding https://www.canva.com/design/DAHd2SfqhEs/edit_

## 7. Requisitos não funcionais
- Custo: no máximo uma chamada extra ao redator por item acima do limite (D13).

## 8. Casos de borda
- Vários itens acima do limite: reescritos numa chamada só, cada um uma vez.
- Reescrita que inventa ou remove a entrega citada: rejeitada pela validação atual do redator (RN01).
- Bloco com mais itens do que cabe: tratado como "acima do limite" do bloco e pedido ao redator ser mais objetivo (RN28).
- Link sem endereço: o nome aparece sem link. Nome de link vazio: usa "Link".

## 9. Perguntas em aberto
N/A

_Registro:_
- Item que continua acima do limite depois da reescrita: bloquear a análise (como diz a feature) ou salvar o rascunho com aviso na revisão, para o analista decidir? Recomendação: seguir a feature e bloquear, já que a geração de novo é barata.
Resposta: Bloquear
Resolvido: seção 2 (geração bloqueada, nada é salvo) e critério 3 da seção 6
- Links estouram o bloco no Canva (a URL inteira aparece). Deixar fora desta spec?
Resposta: Incluir na SPEC-033 (chat, 15/12/2026)
Resolvido: seções 2, 6 e 8. A FTE-011 no Notion ganhou a linha em "Resultado esperado" (15/12/2026).
- Nomes de entrega longos invadem a linha de baixo do quadro (print da Cobrança Recorrente). Incluir na SPEC-033?
Resposta: vamos incluir na spec, mas o texto vai de 9 pra 7, e nao de 10 pra 8 (chat, 15/12/2026)
Resolvido: seções 2 e 6. A FTE-011 no Notion ganhou a linha em "Resultado esperado" (15/12/2026).
