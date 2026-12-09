# Entidades e relacionamentos

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

> Fonte única da verdade para entidades. O Miro contém apenas jornadas. Modelo definido pela D7 (aprovada em 09/12/2026).

## Entidades

```
Projeto {
  id                    // gerado pela aplicação
  nome                  // nome do projeto, informado pelo usuário
  descricao             // descrição do projeto, informada pelo usuário
  analista_responsavel  // nome do analista; aparece em "Atualizado em/por" no report
  notion_page_id        // página do projeto no Notion (extraído do link pela aplicação, sem LLM – D3)
  stakeholders_db_id    // banco de Stakeholders da página
  roadmap_db_id         // banco de Roadmap (entregas do quarter) da página
  criado_em             // data do cadastro
  atualizado_em         // data da última edição (ex.: troca de IDs na virada do quarter – D4)
}

CicloFUP {
  id                    // gerado pela aplicação
  data_referencia       // data da FUP (aparece na capa do report)
  status                // aberto | finalizado
  canva_link            // link do design gerado no Canva; preenchido ao finalizar
  criado_em             // data de abertura do ciclo
  finalizado_em         // data em que o report foi gerado
}

Analise {
  id                    // gerado pela aplicação
  projeto_id            // projeto analisado
  ciclo_fup_id          // ciclo de FUP ao qual a análise pertence
  periodo_inicio        // início do período coberto (RN03 – D6)
  periodo_fim           // fim do período coberto (data da geração)
  conteudo              // JSON com as seções do report (cabeçalho, entregas, destaques, outras entregas, próximos passos, backlog, links)
  versao_formato        // versão do formato do JSON, para evoluir o template sem quebrar análises antigas
  status                // rascunho | aprovada | descartada
  criado_em             // data da geração
  aprovada_em           // data da aprovação; vazio enquanto não aprovada
}
```

## Relacionamentos

```
Projeto  1 ── 0..N  Analise
CicloFUP 1 ── 1..N  Analise
```

- Um Projeto tem zero ou mais Análises, ao longo de vários ciclos.
- Um Ciclo de FUP tem uma ou mais Análises (FUP de um ou de vários projetos).
- Toda Análise pertence a exatamente um Projeto e a exatamente um Ciclo de FUP.
- Em um mesmo Ciclo, cada Projeto tem no máximo uma Análise aprovada.
- Um Ciclo só pode ser finalizado quando todos os seus projetos têm uma Análise aprovada.
- A comparação (Sprint 05) usa a última Análise aprovada do mesmo Projeto em um Ciclo anterior.

## Simplificações intencionais do MVP
- Sem entidade Usuário nem `user_id`: acesso por senha única até a v1 (D8). "Atualizado por" vem de `analista_responsavel`.
- Sem entidade Quarter: na virada do quarter, o usuário edita os IDs do Notion no Projeto (D4).
- O "Report executivo" não é uma entidade própria: é o Ciclo de FUP finalizado com seu `canva_link`.
- KRs, Foco, Prioridades e Stakeholders não são guardados no Projeto: são lidos do Notion a cada análise e ficam registrados dentro do `conteudo` da Análise (D5).
- As tabelas semanais de Evoluções e Mudanças de status não são cadastradas: a estratégia para localizá-las será decidida na Sprint 03 (pendência da D4).
