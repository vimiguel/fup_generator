# SPEC-010: Padrão visual e estrutura de telas

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-002
**Sprint:** 02
**Depende de:** N/A
**Referências:** D1, D8, mock "Padrão visual" (https://claude.ai/artifact/3AgJj1sfWVpx4W9WWcG387)

## 1. Objetivo
Como analista, quero navegar pela aplicação por um menu lateral fixo e ver botões, status e mensagens de erro sempre com a mesma aparência, para chegar a Ciclos de FUP e Projetos em um clique e entender a tela sem pensar.

## 2. Escopo
**Inclui:**
- Valores do padrão num lugar só (cores, fontes, espaçamentos, cantos): fundo #F6F6F3, superfície #FFFFFF, texto #17172B, texto de apoio #5E5E70, ação #4B3FD8 (suave #EEECFD), aprovado #127A4B, destrutivo #A3261F, bordas #E4E4DF.
- Fontes Inter (texto) e Space Grotesk (títulos), do Google Fonts.
- Componentes reutilizáveis: botão (primário, secundário, destrutivo, desabilitado), selo de status (Para revisar, Gerando…, Aprovada, Ciclo aberto, Ciclo finalizado), campo com rótulo e mensagem de erro, cartão, item de lista, tabela, cabeçalho de página (título, subtítulo e ação) e destaque "O que mudou".
- Estrutura de tela: menu lateral escuro com o nome "FUP generator", itens "Ciclos de FUP" e "Projetos" (item da tela atual destacado) e "Sair"; área de conteúdo clara à direita.
- Tela de entrada (senha, D8) no novo padrão, sem o menu.
- Item "Ciclos de FUP" leva a uma página simples "Em breve" até as telas da FTE-003.
- Página inicial abre direto em Projetos; a contagem de projetos sai.

**Não inclui:**
- Logo do app: por enquanto só o nome "FUP generator".
- Tema escuro e versão para celular otimizada (as telas só não podem quebrar em tela pequena).
- Telas do ciclo de FUP: FTE-003.
- Reestilizar as telas de Projetos: SPEC-011.

## 3. Regras de negócio
- N/A (sem regra nova; a proteção por senha da D8 continua igual).

## 4. Fluxo esperado
1. Analista abre a aplicação e vê a tela de entrada no novo padrão.
2. Entra com a senha e vê o menu lateral com Ciclos de FUP e Projetos.
3. Clica num item e vai para a tela correspondente; o item fica destacado.
4. Clica em "Sair" e volta para a tela de entrada.

## 5. Dados
- N/A (só aparência; nenhuma entidade lida ou alterada).

## 6. Critérios de aceite
- [x] [auto] Dado o conjunto de cores do padrão, quando calculo o contraste de cada par texto/fundo usado, então todos ficam em 4,5:1 ou mais.
- [x] [auto] Dado o código das telas, quando procuro cores escritas direto (fora do lugar único do padrão), então não encontro nenhuma.
- [x] Dado que entrei com a senha, quando abro qualquer tela, então vejo o menu lateral com "FUP generator", Ciclos de FUP, Projetos e Sair, com o item atual destacado.
- [x] Dado um botão ou link do menu, quando navego só com o teclado, então consigo focar e acionar, e o alvo de clique tem pelo menos 44px.
- [x] Dado uma tela estreita (celular), quando abro a aplicação, então o menu vai para cima do conteúdo e nada fica cortado.
- [x] Dado a tela de entrada, quando erro a senha, então a mensagem aparece no componente de erro do padrão.
- [x] Dado que entrei, quando abro a página inicial, então vou para Projetos.
- [x] Dado o menu, quando clico em Ciclos de FUP, então vejo a página "Em breve".

## 7. Requisitos não funcionais
- Solução mais simples: estilos próprios, sem biblioteca nova (biblioteca de estilo só com ADR).
- Acessibilidade básica: contraste legível, botões e links reais, foco visível, alvos de pelo menos 44px.
- Nenhum recurso exclusivo da Vercel (D1).

## 8. Casos de borda
- Fonte do Google não carrega: o texto cai para a fonte do sistema sem quebrar o layout.
- Nome de projeto ou texto longo em cartão, item de lista ou tabela: quebra de linha, sem invadir outro bloco.

## 9. Perguntas em aberto
N/A
