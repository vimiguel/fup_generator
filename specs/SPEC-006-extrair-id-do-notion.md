# SPEC-006: Extrair ID do Notion a partir do link

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-001
**Sprint:** 01
**Depende de:** N/A
**Referências:** RN04, RN07, D3, D4

## 1. Objetivo
Como analista, quero colar os links do Notion do meu projeto e ter os IDs extraídos automaticamente, para não precisar procurar o ID dentro do link.

## 2. Escopo
**Inclui:**
- Função da aplicação que recebe um link do Notion e devolve o ID (32 caracteres hexadecimais, minúsculos, sem hífens) ou um erro com o motivo.
- Aceita link de página (com ou sem nome antes do ID) e link de banco (com `?v=` de visão, que é ignorado).
- Aceita os domínios `notion.so`, `www.notion.so` e `app.notion.com`, com ou sem `https://`.
- Aceita ID com hífens (formato 8-4-4-4-12) e o normaliza para 32 caracteres sem hífens.
- Aceita o ID puro, sem link (32 caracteres, com ou sem hífens).
- Mensagens de erro em português, prontas para a tela (usadas na SPEC-007 e na SPEC-008).

**Não inclui:**
- Acessar o Notion para conferir se a página existe ou se o token tem acesso (Sprint 03).
- Tela: a função é usada pelas telas da SPEC-007 e da SPEC-008.
- IDs das tabelas semanais (Sprint 03, pendência da D4).
- Links de páginas publicadas (`*.notion.site`): recusados como "não é um link do Notion"; a mensagem pede o link interno do Notion.

## 3. Regras de negócio
- RN04: guarda-se só o ID extraído, sem LLM (D3); o link não é guardado.
- RN07: link do qual não se extrai um ID é recusado; a mensagem indica o campo e o motivo.

## 4. Fluxo esperado
1. A tela envia o texto colado em cada campo de link.
2. A aplicação remove espaços nas pontas e confere se é um ID puro ou um link do Notion.
3. Pega o ID do caminho do link (o último bloco de 32 caracteres), ignorando o que vem depois de `?` ou `#`.
4. Devolve o ID ou o motivo do erro.

## 5. Dados
- Nenhum dado gravado. Só transforma texto.

## 6. Critérios de aceite
- [x] [auto] Dado o link `https://app.notion.com/p/Q2-PIX-efcb4fdf253e82bbb2a6810c720c79c4`, quando o ID é extraído, então o ID é `efcb4fdf253e82bbb2a6810c720c79c4`.
- [x] [auto] Dado o link `https://app.notion.com/p/24eb4fdf253e8392a25d819e18377463?v=3e9b4fdf253e83aa9b660870bc53d463`, quando o ID é extraído, então o ID é `24eb4fdf253e8392a25d819e18377463` (não o da visão).
- [x] [auto] Dado o link `https://www.notion.so/workspace/Titulo-596b4fdf253e838281cb8160f5cece78`, quando o ID é extraído, então o ID é `596b4fdf253e838281cb8160f5cece78`.
- [x] [auto] Dado um ID com hífens ou letras maiúsculas, quando o ID é extraído, então o ID volta em 32 caracteres minúsculos, sem hífens.
- [x] [auto] Dado um link de outro site (ex.: `https://google.com/...`), quando o ID é extraído, então o erro é "não é um link do Notion".
- [x] [auto] Dado um link do Notion sem ID (ex.: `https://www.notion.so/`), quando o ID é extraído, então o erro é "não foi possível encontrar o ID da página no link".
- [x] [auto] Dado texto vazio ou só espaços, quando o ID é extraído, então o erro é "campo obrigatório".
- [x] [auto] Dado o ID puro `efcb4fdf253e82bbb2a6810c720c79c4` (sem link), quando o ID é extraído, então o ID é `efcb4fdf253e82bbb2a6810c720c79c4`.
- [x] [auto] Dado um link `https://exemplo.notion.site/Pagina-efcb4fdf253e82bbb2a6810c720c79c4`, quando o ID é extraído, então o erro é "não é um link do Notion".

## 7. Requisitos não funcionais
- Sem chamada externa (Notion ou LLM): roda dentro de `testar`, sem internet.

## 8. Casos de borda
- Espaços ou quebra de linha antes ou depois do link: ignorados.
- Link sem `https://`: aceito.
- Texto que é só o ID (sem link): aceito.

## 9. Perguntas em aberto
N/A
