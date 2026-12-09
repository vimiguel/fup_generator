# D1: Stack da aplicação

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
A Sprint 00 precisa de uma base técnica para que as features sejam implementadas. O PMO não é desenvolvedor, então a stack precisa ser popular, barata e bem suportada pelo Claude.

## Decisão
Next.js (TypeScript) + Postgres no Neon + Prisma + Vercel + GitHub Actions + SDK da Anthropic.

- Next.js: telas e backend no mesmo projeto, deploy nativo na Vercel.
- Neon (Postgres): banco gerenciado, plano gratuito, Postgres padrão.
- Prisma: define as tabelas em um arquivo e gera as migrações.
- GitHub Actions: roda `testar` a cada push/PR.
- Anthropic (Claude): único provedor de LLM, chave via variável de ambiente.

## Consequências
- Proibido usar recurso exclusivo da Vercel; configuração só por variáveis de ambiente.
- O risco de trocar o Neon é baixo: é Postgres padrão, a troca é só a string de conexão.

_Alternativa descartada:_ Supabase (traz autenticação e storage que o MVP não usa) e banco sem SQL (dificulta o histórico e a comparação de análises).
