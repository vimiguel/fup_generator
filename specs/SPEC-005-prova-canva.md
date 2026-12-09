# SPEC-005: Prova de conceito do Canva (Autofill de brand template)

**Status:** rascunho
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** SPEC-001 (só o repositório; não depende de Vercel nem banco)
**Referências:** D2, D10, Miro: N/A

## 1. Objetivo
Como PMO, quero provar que um app próprio no Canva Developers gera uma página do template FUP a partir de um JSON, para decidir o caminho de saída (Autofill ou plano B) antes de investir em telas.

## 2. Escopo
**Inclui:**
- App criado no Canva Developers (Connect API), OAuth configurado com redirecionamento local.
- Template FUP publicado como brand template, com campos de dados nomeados.
- Script local (`scripts/prova-canva`) que lê `scripts/fup-exemplo.json` e devolve o link do design gerado.
- Código já no formato do módulo `canva` da D2 (entrada: análise; saída: link), para ser reaproveitado.
- Relatório do resultado em `docs/prova-canva.md`.

**Não inclui:**
- Tela, rota na Vercel, gravação de tokens no banco, plano B implementado (só decidido).

## 3. Regras de negócio
- D10: critério de sucesso = cabeçalho, entregas em destaque, próximos passos e tabela de entregas preenchidos, com link do design devolvido.

## 4. Fluxo esperado
1. Dev roda o script → navegador abre o login do Canva (uma vez).
2. Script envia o JSON ao Autofill e aguarda o job terminar.
3. Script imprime o link do design.
4. PMO abre o design e registra, por seção: funcionou / parcial / não funcionou.

## 5. Dados
- `fup-exemplo.json` fictício (sem dados reais da empresa). Nenhuma entidade do banco.

## 6. Critérios de aceite
- [ ] Dado o JSON fixo, quando rodo o script, então recebo um link de design que abre no Canva.
- [ ] Texto do cabeçalho, destaques e próximos passos aparecem nos lugares certos.
- [ ] Resultado da tabela/timeline registrado (direto, texto por linha ou imagem).
- [ ] `docs/prova-canva.md` com veredito: **segue com Autofill** ou **ativa plano B**, e a ADR D10 atualizada se mudar algo.

## 7. Requisitos não funcionais
- Client ID/secret e tokens só em `.env.local`; nunca no git.
- Prova com tempo-limite (timebox) de 4 h; estourou, decide com o que tiver.

## 8. Casos de borda
- API responde que o recurso exige Enterprise → isso já é o resultado da prova: plano B.
- Texto maior que a caixa do template: registrar limite de caracteres por campo (vira regra para o prompt do LLM).

## 9. Perguntas em aberto
- O template FUP já tem os campos nomeados (Data autofill) ou ainda precisa ser preparado no Canva? Quem faz e quando?
Resposta, não de forma estruturada, a primeira pagina do canva tem o que precisa estar em cada campo, mas não no formato de autofill

- A conta Canva usada é pessoal ou da empresa? O app e o template ficam presos a essa conta.
Resposta: pessoal
