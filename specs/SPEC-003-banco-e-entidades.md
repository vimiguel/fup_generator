# SPEC-003: Banco de dados (Neon + Prisma) com entidades do MVP

**Status:** implementada
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** SPEC-001
**Referências:** D1, D7, D9, `docs/entidades.md`, Miro: N/A

## 1. Objetivo
Como PMO, quero o banco criado com as tabelas Projeto, Ciclo de FUP e Análise e a página inicial lendo do banco em produção, para que a Sprint 01 comece direto no cadastro de projetos.

## 2. Escopo
**Inclui:**
- Neon projeto `Fup generator` (`late-boat-26959153`, região sa-east-1): branch `production` (já existe) + branch `development` (criar, filha de production).
- Prisma com `schema.prisma` refletindo exatamente `docs/entidades.md` (D7).
- Migração inicial versionada no git; aplicada nos dois bancos.
- Página inicial exibindo um dado lido do banco (ex.: "Projetos cadastrados: 0").
- Módulo único de acesso ao banco (`lib/db`), sem consultas espalhadas.
- Comando `testar:completo` (inclui checagens com banco, contra a branch `development`) e comandos de migração no CLAUDE.md.
- Migração de produção aplicada no build da Vercel (`prisma migrate deploy`); no MVP, só migrações aditivas.
- Regra "no mesmo Ciclo, cada Projeto tem no máximo uma Análise aprovada" garantida no banco por índice único parcial (SQL manual na migração).
- Tabelas e colunas em português e snake_case, iguais a `docs/entidades.md`.

**Não inclui:**
- Telas de cadastro (Sprint 01), dados de exemplo em produção.

## 3. Regras de negócio
- Relacionamentos da D7: Projeto 1–0..N Análise; CicloFUP 1–1..N Análise; Análise pertence a 1 Projeto e 1 Ciclo.
- "No mesmo Ciclo, cada Projeto tem no máximo uma Análise aprovada": garantida no banco (índice único parcial).
- "Ciclo só finaliza com todas as análises aprovadas" é regra de aplicação (Sprint de finalização), não do banco.

## 4. Fluxo esperado
1. Dev altera `schema.prisma` → gera migração localmente contra a branch `development`.
2. Migração vai no PR; preview usa `development`.
3. No build da Vercel, a migração é aplicada em `production` (`prisma migrate deploy`).
4. Página inicial em produção mostra o dado lido do banco.

## 5. Dados
- `Projeto`, `CicloFUP`, `Analise` com os campos de `docs/entidades.md`.
- `status` como enum (`aberto|finalizado`; `rascunho|aprovada|descartada`); `conteudo` como JSONB; `versao_formato` inteiro começando em 1.
- IDs: UUID gerado pela aplicação. Datas em UTC.
- Exclusão: Análise não é apagada em cascata ao apagar Projeto (bloquear exclusão de Projeto com análises).

## 6. Critérios de aceite
- [x] Dado o Neon, quando listo as branches, então existem `production` e `development`.
- [x] Dado o schema, quando comparo com `docs/entidades.md`, então todos os campos e relacionamentos batem.
- [x] Dado um banco vazio, quando rodo a migração, então as 3 tabelas são criadas sem erro (nas duas branches).
- [x] Dada a aplicação rodando localmente contra a branch `development`, quando abro a página inicial, então vejo o dado lido do banco.
- [x] [auto] Dado que `DATABASE_URL` não existe, quando o módulo `lib/db` é carregado, então ele falha com mensagem clara.

## 7. Requisitos não funcionais
- Conexão "pooled" para a aplicação e "direta" para migrações (exigência do Neon com Prisma).
- O banco free suspende após inatividade: primeira consulta pode levar ~1 s. Aceito no MVP.

## 8. Casos de borda
- Migração que falha em produção: o deploy não deve subir com schema inconsistente.
- Branch `development` com dados sujos: pode ser resetada a partir de `production` a qualquer momento.

## 9. Perguntas em aberto
N/A

_Registro:_
- **Onde aplicar a migração de produção?** Recomendação: no build da Vercel (`prisma migrate deploy`), só aditiva no MVP. Alternativa: manual pelo dev após o merge (mais controle, mais esquecimento).
Respostas:  pode ser no build
Resolvido: seção 2 e fluxo, passo 3.

- **Regra "uma Análise aprovada por Projeto/Ciclo":** garantir no banco (índice único parcial, exige SQL manual na migração) ou só na aplicação? Recomendação: no banco — é a regra que protege o report.
Resposta: pode seguir a recomendação
Resolvido: índice único parcial (seção 2).

- Nomes no banco: tabelas/colunas em português e snake_case, iguais a `docs/entidades.md`? Recomendação: sim.
Sim, concordo
Resolvido: seção 2.
