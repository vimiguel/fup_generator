# SPEC-002: Deploy na Vercel (produção + preview por PR)

**Status:** implementada
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** SPEC-001, SPEC-003
**Referências:** D1, D8, D9, D11, Miro: N/A

## 1. Objetivo
Como PMO, quero que cada PR gere um link de preview e cada merge na `main` publique em produção, para testar mudanças antes de chegarem aos usuários sem nenhum passo manual.

## 2. Escopo
**Inclui:**
- Projeto na Vercel ligado ao repositório do GitHub.
- Produção = branch `main`; preview automático para todo PR.
- Variáveis de ambiente cadastradas manualmente no painel da Vercel por ambiente (Production / Preview / Development) — lista no `.env.example`. Sem a integração Neon ↔ Vercel (uma única branch de desenvolvimento, conforme D9).
- Região das funções em São Paulo (`gru1`), a mesma região do Neon (`sa-east-1`).

**Não inclui:**
- Domínio próprio, homologação dedicada (D9), proteção de preview da Vercel (D8 descarta recurso pago/exclusivo).

## 3. Regras de negócio
- D1: nada exclusivo da Vercel; toda configuração via variáveis de ambiente (a região é configuração de hospedagem, não de código).
- D9: preview usa o banco de desenvolvimento, nunca o de produção.

## 4. Fluxo esperado
1. Dev abre PR → Vercel comenta no PR com o link de preview.
2. PMO valida no link de preview.
3. Merge na `main` → Vercel publica em produção.

## 5. Dados
- N/A (variáveis: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `APP_PASSWORD`, `SESSION_SECRET`; Canva e Anthropic entram quando forem usados no app).

## 6. Critérios de aceite
- [x] Dado um PR aberto, quando o build termina, então há um link de preview funcionando.
- [x] Dado um merge na `main`, quando o build termina, então a URL de produção mostra a nova versão.
- [x] Dado o painel da Vercel, quando confiro as variáveis, então `DATABASE_URL` de Preview aponta para a branch `development` do Neon e a de Production para `production`.
- [x] Dado o repositório, quando busco por valores de variáveis, então nenhum aparece (só nomes no `.env.example`).

## 7. Requisitos não funcionais
- Custo zero no MVP: plano Hobby da Vercel (D11).
- Funções na mesma região do banco, para evitar ~100+ ms por consulta (EUA ↔ São Paulo).

## 8. Casos de borda
- Build de produção falha: a versão anterior continua no ar (comportamento padrão da Vercel).
- Variável ausente: o app deve falhar no build/início com mensagem clara, não em tempo de uso.

## 9. Perguntas em aberto
N/A

_Registro:_
- **Plano da Vercel:** o Hobby (grátis) é, pelos termos, para uso pessoal e não comercial. Uma ferramenta interna da empresa pode não se enquadrar. Decisão do PMO: aceitar o risco no MVP, usar Pro, ou pedir conta corporativa. Vale registrar como ADR.
Resposta: Aceito o risco, pode registrar como ADR
Resolvido: D11 (plano Hobby no MVP).

- Usar a integração oficial Neon ↔ Vercel? Recomendação: **não** — ela cria uma branch do Neon por preview (limite de 10 branches no plano free) e contradiz a D9 (uma branch de dev). Variáveis manuais são mais simples.
Resposta: vamos seguir pelo mais simples, eu posso configurar a variavel na vercel
Resolvido: variáveis manuais, sem integração (seção 2).

