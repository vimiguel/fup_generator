# Histórico do template

> Mudanças no template que valem para todos os projetos. Projeto novo sempre parte da versão mais recente.

## v1.0 (06/12/2026)
Origem: projeto Mesma Página (Gerador de alinhamento), Sprints 0 a 12.
- `CLAUDE.md` genérico com governança, ciclo de vida e seções de stack para preencher.
- IDs do Notion centralizados em `.claude/notion.md` (antes repetidos dentro de cada comando).
- Comandos: `/sincronizar`, `/spec`, `/implementar`, `/fechar-sprint` (adaptados) e novos `/iniciar` e `/aprovar`.
- Regras por pasta: `specs.md`, `docs-sincronizados.md`, `banco-de-dados.md`.
- `settings.json` bloqueia leitura de `.env`. Regras de push na `main`: a definir pelo PMO.
- Link do repositório GitHub vem do Notion (Documentos importantes); `/iniciar` conecta a pasta a ele.
- Trava local de push na `main`: `scripts/instalar-trava-main.sh`.
