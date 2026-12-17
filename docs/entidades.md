# Entidades e relacionamentos

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

> Fonte única da verdade para entidades. O Miro contém apenas jornadas. Modelo definido pela D7 (aprovada em 09/12/2026) e atualizado pela D12 (12/12/2026): os links do Notion passam para o Trimestre do projeto. Em 12/12/2026 (FTE-005) entra o Projeto do ciclo, que guarda os projetos escolhidos para o ciclo antes de existir análise. Em 16/12/2026 (FTE-013) a Análise passa a guardar a comparação com a FUP anterior. Em 16/12/2026 (FTE-015, D16) entra o Usuário, que substitui a senha única.

## Entidades

```
Projeto {
  id                    // gerado pela aplicação
  nome                  // nome do projeto, informado pelo usuário
  descricao             // descrição do projeto, informada pelo usuário
  analista_responsavel  // nome do analista; aparece em "Atualizado em/por" no report
  criado_em             // data do cadastro
  atualizado_em         // data da última edição
}

TrimestreProjeto {
  id                    // gerado pela aplicação
  projeto_id            // projeto ao qual o trimestre pertence
  ano                   // ex.: 2026
  trimestre             // Q1 | Q2 | Q3 | Q4; ano + trimestre não se repete no projeto (RN15)
  notion_page_id        // página do trimestre no Notion (extraído do link pela aplicação, sem LLM – D3)
  stakeholders_db_id    // banco de Stakeholders da página
  roadmap_db_id         // banco de Roadmap (épicos do trimestre)
  evolucoes_db_id       // tabela de Evoluções do trimestre (D4); Entregas e Status são descobertos por ela
  criado_em             // data do cadastro
  atualizado_em         // data da última edição
}

CicloFUP {
  id                    // gerado pela aplicação
  data_referencia       // data da FUP (aparece na capa do report)
  status                // aberto | finalizado
  canva_link            // link do design do ciclo no Canva (RN34); preenchido ao gerar o report; apagado se uma aprovação for desfeita (RN35)
  criado_em             // data de abertura do ciclo
  finalizado_em         // data em que o ciclo foi fechado (só com o report gerado – RN34)
}

ProjetoCiclo {
  id                    // gerado pela aplicação
  ciclo_fup_id          // ciclo de FUP
  projeto_id            // projeto escolhido para o ciclo; não se repete no mesmo ciclo
  criado_em             // data em que o projeto entrou no ciclo
}

Analise {
  id                    // gerado pela aplicação
  projeto_id            // projeto analisado
  ciclo_fup_id          // ciclo de FUP ao qual a análise pertence
  periodo_inicio        // início do período coberto (RN03 – D6)
  periodo_fim           // fim do período coberto (data da geração)
  pacote                // JSON com o que foi lido do Notion no período, salvo antes de qualquer LLM (FTE-006)
  conteudo              // JSON com as seções do report (cabeçalho, roadmap, entregas, destaques, outras entregas, próximos passos, backlog, links)
  revisao               // JSON do agente revisor: ajustes por criticidade, pontos de exposição, pronta para enviar (D13)
  analise_anterior_id   // FUP anterior usada na comparação (FTE-013); vazio na primeira FUP do projeto no trimestre
  comparacao            // JSON da comparação (FTE-013): diferenças calculadas pela aplicação, sem LLM (D3), e o texto do agente comparador (resumo, avanços, pontos de atenção, novidades); vazio na primeira FUP; refeito ao gerar de novo (RN29); não vai para o report do Canva
  versao_formato        // versão do formato do JSON, para evoluir o template sem quebrar análises antigas
  status                // rascunho | aprovada | descartada
  criado_em             // data da geração
  aprovada_em           // data da aprovação; vazio enquanto não aprovada
}

ConexaoCanva {
  id                    // gerado pela aplicação; existe no máximo uma (conta do PMO – D14)
  token_acesso          // token de acesso do Canva, cifrado (chave em variável de ambiente – D14)
  token_renovacao       // token de renovação, cifrado; trocado a cada renovação (guardar sempre o novo)
  expira_em             // validade do token de acesso
  selos                 // JSON: valor de Status ou Prioridade → imagem já enviada ao Canva; valor sem selo usa o selo vazio e é avisado na revisão; cor nova = cadastrar a imagem, sem mudar código
  atualizado_em         // data da última conexão ou renovação
}

Usuario {
  id                    // gerado pela aplicação
  email                 // único, em minúsculas e sem espaços nas pontas (RN42)
  senha_hash            // hash da senha gerada pela aplicação; a senha nunca é guardada em texto (RN43)
  perfil                // dono | coordenador; só o dono libera acesso e gera nova senha (RN44)
  status                // pendente | ativo; vira ativo no primeiro login (RN45)
  criado_em             // data em que o acesso foi liberado
}
```

## Relacionamentos

```
Projeto  1 ── 0..N  TrimestreProjeto
Projeto  1 ── 0..N  Analise
CicloFUP 1 ── 1..N  ProjetoCiclo  N..1  Projeto
CicloFUP 1 ── 0..N  Analise
Analise  N ── 0..1  Analise (FUP anterior)
```

- Um Projeto tem zero ou mais Trimestres; o Ciclo de FUP usa o Trimestre que contém a sua data de referência (RN19).
- Um Projeto tem zero ou mais Análises, ao longo de vários ciclos.
- Um Ciclo de FUP tem um ou mais Projetos do ciclo, escolhidos ao iniciar o ciclo. Um mesmo Projeto pode estar em vários ciclos (RN12), mas só uma vez em cada ciclo.
- Um Ciclo de FUP tem zero ou mais Análises: a Análise nasce na geração (FTE-006 e FTE-007), sempre de um Projeto do ciclo.
- Toda Análise pertence a exatamente um Projeto e a exatamente um Ciclo de FUP.
- A ConexaoCanva não se relaciona com outras entidades: é única e serve a todos os ciclos (FTE-009).
- O Usuario não se relaciona com outras entidades: todo Usuário vê e usa todos os Projetos e Ciclos de FUP (RN44, D16).
- Em um mesmo Ciclo, cada Projeto tem no máximo uma Análise aprovada.
- Um Ciclo só pode ser finalizado quando todos os seus Projetos do ciclo têm uma Análise aprovada.
- A comparação (FTE-013) usa como FUP anterior a Análise aprovada do mesmo Projeto no último Ciclo finalizado em que ele teve Análise aprovada, dentro do mesmo Trimestre. Ciclos abertos não contam. Sem FUP anterior, é a primeira FUP do projeto no trimestre, sem comparação.

## Simplificações intencionais do MVP
- ~~Sem entidade Usuário nem `user_id`: acesso por senha única até a v1 (D8).~~ Substituído pela D16: existe o Usuario, mas sem `user_id` nos dados. "Atualizado por" continua vindo de `analista_responsavel`.
- ~~Sem entidade Quarter: na virada do quarter, o usuário edita os IDs do Notion no Projeto (D4).~~ Substituído pela D12: cada trimestre é um TrimestreProjeto.
- O "Report executivo" não é uma entidade própria: é o Ciclo de FUP finalizado com seu `canva_link`.
- KRs, Foco, Prioridades e Stakeholders não são guardados no Projeto: são lidos do Notion a cada análise e ficam registrados dentro do `conteudo` da Análise (D5).
- Entregas, épicos, cards semanais e status não são guardados como entidades: são lidos do Notion a cada análise e ficam registrados no `pacote` da Análise (D4).
