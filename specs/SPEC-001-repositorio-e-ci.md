# SPEC-001: Repositório, projeto Next.js e CI

**Status:** implementada
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO)
**Sprint:** 00
**Depende de:** N/A
**Referências:** D1, D9, Miro: N/A

## 1. Objetivo
Como PMO (dono do produto), quero um repositório com projeto Next.js e testes automáticos a cada push, para que toda feature futura passe por uma esteira de qualidade antes de chegar à produção.

## 2. Escopo
**Inclui:**
- Pasta já ligada ao repositório `vimiguel/fup_generator` (feito).
- Projeto Next.js + TypeScript (App Router) com uma página "olá mundo".
- Comando `testar` (`npm run testar`) = lint + tipos + testes unitários sem banco (Vitest), conforme CLAUDE.md.
- GitHub Actions rodando `testar` em todo push e todo PR.
- Trava contra push direto na `main`: hook local (feito, `.git/hooks/pre-push`) + proteção de branch no GitHub (repositório público), exigindo PR e o job `testar` verde.
- `.env.example` com as variáveis previstas (sem valores) e `.env*` no `.gitignore`.
- Seções "Stack" e "Comandos técnicos" do CLAUDE.md preenchidas (D1).

**Não inclui:**
- Deploy (SPEC-002), banco (SPEC-003), senha (SPEC-004).

## 3. Regras de negócio
- N/A (infraestrutura). Regra técnica: nenhum segredo entra no git (D1).

## 4. Fluxo esperado
1. Dev cria branch `spec-NNN` a partir da `main`.
2. Faz push → GitHub Actions roda `testar`.
3. Abre PR para a `main` → Actions roda de novo; PR só faz merge com Actions verde.
4. Tentativa de push direto na `main` é recusada.

## 5. Dados
- N/A.

## 6. Critérios de aceite
- [x] Dado o repositório clonado, quando rodo `npm install && npm run dev`, então vejo "olá mundo" em localhost.
- [x] Dado um push em qualquer branch, quando o Actions termina, então o job `testar` aparece verde.
- [x] Dado um teste propositalmente quebrado em um PR, quando o Actions roda, então o job fica vermelho e o merge é bloqueado.
- [x] Dado `git push origin main` local, quando executo, então o push é recusado.
- [x] [auto] Dado o comando `npm run testar`, quando executo, então ao menos um teste unitário roda e passa.

## 7. Requisitos não funcionais
- `testar` roda em menos de 2 min no Actions e **não depende de banco nem de internet** (testes que tocam serviços externos ficam fora do CI).
- Node na versão LTS fixada em `.nvmrc` e no `package.json` (`engines`).

## 8. Casos de borda
- Push com `.env` acidental: `.gitignore` impede; se vazar, a chave é rotacionada (não basta apagar o commit).

## 9. Perguntas em aberto
N/A

_Registro:_
- O repositório é **privado** e sua conta GitHub é **Free**? Se sim, a proteção de branch do GitHub não está disponível; a trava será um hook local `pre-push` (protege só a sua máquina) + regra "PR obrigatório" quando/se houver GitHub Pro. Confirmar.
Resposta: o projeto nao é privado e minha conta é free
Resolvido: repositório público, proteção de branch do GitHub disponível no Free.
