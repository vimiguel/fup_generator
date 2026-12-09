# SPEC-003: Banco de dados (Neon + Prisma) com entidades do MVP

**Status:** rascunho
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** SPEC-001, SPEC-002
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

**Não inclui:**
- Telas de cadastro (Sprint 01), dados de exemplo em produção.

## 3. Regras de negócio
- Relacionamentos da D7: Projeto 1–0..N Análise; CicloFUP 1–1..N Análise; Análise pertence a 1 Projeto e 1 Ciclo.
- "No mesmo Ciclo, cada Projeto tem no máximo uma Análise aprovada" — ver Perguntas em aberto (onde garantir).
- "Ciclo só finaliza com todas as análises aprovadas" é regra de aplicação (Sprint de finalização), não do banco.

## 4. Fluxo esperado
1. Dev altera `schema.prisma` → gera migração localmente contra a branch `development`.
2. Migração vai no PR; preview usa `development`.
3. No merge, a migração é aplicada em `production` (ver pergunta sobre quando).
4. Página inicial em produção mostra o dado lido do banco.

## 5. Dados
- `Projeto`, `CicloFUP`, `Analise` com os campos de `docs/entidades.md`.
- `status` como enum (`aberto|finalizado`; `rascunho|aprovada|descartada`); `conteudo` como JSONB; `versao_formato` inteiro começando em 1.
- IDs: UUID gerado pela aplicação. Datas em UTC.
- Exclusão: Análise não é apagada em cascata ao apagar Projeto (bloquear exclusão de Projeto com análises).

## 6. Critérios de aceite
- [ ] Dado o Neon, quando listo as branches, então existem `production` e `development`.
- [ ] Dado o schema, quando comparo com `docs/entidades.md`, então todos os campos e relacionamentos batem.
- [ ] Dado um banco vazio, quando rodo a migração, então as 3 tabelas são criadas sem erro (nas duas branches).
- [ ] Dada a URL de produção, quando acesso (após senha), então vejo o dado lido do banco de produção.
- [ ] [auto] Teste unitário valida que o módulo `lib/db` falha com mensagem clara se `DATABASE_URL` não existir.

## 7. Requisitos não funcionais
- Conexão "pooled" para a aplicação e "direta" para migrações (exigência do Neon com Prisma).
- O banco free suspende após inatividade: primeira consulta pode levar ~1 s. Aceito no MVP.

## 8. Casos de borda
- Migração que falha em produção: o deploy não deve subir com schema inconsistente.
- Branch `development` com dados sujos: pode ser resetada a partir de `production` a qualquer momento.

## 9. Perguntas em aberto
- **Onde aplicar a migração de produção?** Recomendação: no build da Vercel (`prisma migrate deploy`), só aditiva no MVP. Alternativa: manual pelo dev após o merge (mais controle, mais esquecimento).
Respostas:  pode ser no build

- **Regra "uma Análise aprovada por Projeto/Ciclo":** garantir no banco (índice único parcial, exige SQL manual na migração) ou só na aplicação? Recomendação: no banco — é a regra que protege o report.
Resposta: pode seguir a recomendação

- Nomes no banco: tabelas/colunas em português e snake_case, iguais a `docs/entidades.md`? Recomendação: sim.
Sim, concordo
