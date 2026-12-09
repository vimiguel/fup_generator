# SPEC-005: Prova de conceito do Canva (Autofill a partir de design)

**Status:** implementada
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** SPEC-001
**Referências:** D2, D10, `docs/artefatos/fup-template.md`, Miro: N/A

## 1. Objetivo
Como PMO, quero provar que um app próprio no Canva Developers gera uma página do template FUP a partir de um JSON, para confirmar o caminho de saída (Autofill ou plano B) antes de investir em telas.

## 2. Escopo
**Inclui:**
- **Preparação do modelo (antes do código, com ok do PMO):** cópia só da página de report do template oficial (`DAHc_YYyfxc`), com os elementos marcados como campos de autofill. O original não é alterado. A página 1 do template é o guia do que vai em cada campo.
- Regras do modelo: um estilo por campo (título fixo no modelo, conteúdo como campo); tabela de entregas como grade de caixas de texto, 5 linhas (`E{n}_<COLUNA>`), porque tabela nativa não aceita campo.
- Tabela colorida: as células de **Prioridade** e **Status** das 5 linhas são campos de imagem com selo pronto (asset), escolhido pela aplicação pelo valor. 7 selos: Alta, Média, Baixa, Entregue, Em andamento, Backlog e vazio. Linhas separadoras e cabeçalho fixos no modelo, imitando a tabela original. (Escopo ampliado de uma célula para a tabela, com ok do PMO em 09/12/2026.)
- App no Canva Developers (Connect API), OAuth com PKCE e redirecionamento local; escopos mínimos de leitura/escrita de design (e de asset, para o selo).
- Módulo `lib/canva` (D2): recebe o JSON da análise, valida os campos contra o dataset do modelo, cria o design (`create_from_design`), aguarda o job e devolve o link.
- Script local `scripts/prova-canva` com `scripts/fup-exemplo.json` fictício.
- `CANVA_CLIENT_ID`, `CANVA_CLIENT_SECRET` e `CANVA_MODELO_DESIGN_ID` no `.env.example` (sem valores).
- Resultado em `scripts/prova-canva/RESULTADO.md` e proposta de atualização da D10 no Notion.

**Não inclui:**
- Tela, rota na Vercel, tokens no banco, exportar PDF, linha do tempo dinâmica, plano B implementado.
- Cor condicional do Prazo (data vencida em vermelho): a data muda sempre, não cabe em selo pronto.
- Regra para mais de 5 entregas (vira RN no Notion antes da sprint que gera o report).

## 3. Regras de negócio
- D10: sucesso = cabeçalho, entregas em destaque, próximos passos e tabela de entregas preenchidos, com link do design devolvido.
- D10 cita "brand template"; a API aceita design comum. A prova usa design comum e o resultado atualiza a D10.

## 4. Fluxo esperado
1. Dev roda o script; na primeira vez, o navegador abre o login do Canva.
2. O script compara os campos do JSON com os do modelo; divergência para tudo e lista os nomes.
3. O script cria o design, aguarda o job e imprime o link.
4. PMO abre o design e registra, por seção: funcionou / parcial / não funcionou.

## 5. Dados
- `fup-exemplo.json` fictício, com as seções de `Analise.conteudo` (`docs/entidades.md`). Nenhuma entidade do banco é lida ou gravada.
- Todo campo do modelo é enviado; vazio vai como "-" (campo omitido mantém o texto do modelo).

## 6. Critérios de aceite
- [x] Dado o JSON fixo, quando rodo o script, então recebo um link de design novo que abre no Canva, e o modelo não muda.
- [x] Cabeçalho, destaques, próximos passos e a grade de 5 entregas aparecem nos lugares certos, sem perder formatação.
- [x] As colunas Prioridade e Status das 5 linhas mostram a cor certa para o valor enviado, e a tabela fica visualmente equivalente à original (ou o resultado negativo fica registrado).
- [x] [auto] Dado um JSON com campo inexistente ou faltando, quando valido contra o dataset (simulado), então recebo erro listando os nomes.
- [x] [auto] Dado um JSON com campo vazio, quando monto o envio, então o valor sai como "-".
- [x] `RESULTADO.md` com veredito (**segue com Autofill** ou **plano B**), decisão de cores, limite de caracteres por campo e lista final de campos.

## 7. Requisitos não funcionais
- Client ID/secret e tokens só em `.env.local`; nunca no git, nunca em log.
- Respeitar 60 chamadas/min do Canva (espera entre consultas do job).
- Timebox de 4 h de implementação; estourou, decide com o que tiver.
- Risco aceito: app e modelo ficam na conta pessoal Canva Pro do PMO (como a D11 para a Vercel).

## 8. Casos de borda
- API responde que o plano não permite Autofill → resultado da prova: plano B.
- Selo de imagem não funciona → cores fixas no MVP (só o texto muda).
- Texto maior que a caixa → registrar limite por campo (vira regra para o prompt do LLM).

## 9. Perguntas em aberto
- N/A. Respostas do PMO (09/12/2026): o template não tem campos de autofill (será preparado como em "Inclui"); conta Canva pessoal, plano Pro.
