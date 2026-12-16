# Regras de negócio

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

- **RN01:** _(D3)_ O LLM não cria dado que não esteja na fonte; campo sem informação fica vazio e é sinalizado ao usuário.
- **RN02:** _(D3)_ Status, prazos, prioridades e stakeholders são copiados da fonte sem passar pelo LLM.
- **RN03:** _(D6)_ O período de uma análise começa na data da última análise aprovada do projeto e termina na data da geração. Sem análise anterior, cobre a semana corrente.
- ~~**RN04:** _(FTE-001, D3, D4)_ O Projeto guarda apenas os IDs do Notion (página, banco de Stakeholders, banco de Roadmap), extraídos dos links pela aplicação, sem LLM. O link informado não é guardado.~~ Substituída pela RN13.
- ~~**RN05:** _(FTE-001)_ Nome, descrição, analista responsável e os três links são obrigatórios para salvar um Projeto.~~ Substituída pela RN14.
- ~~**RN06:** _(FTE-001)_ Não pode haver dois Projetos com a mesma página do Notion (`notion_page_id`). O nome do Projeto pode se repetir.~~ Substituída pela RN15.
- **RN07:** _(FTE-001)_ Link do qual não se extrai um ID do Notion é recusado; a mensagem indica o campo e o motivo. Nada é salvo enquanto houver erro.
- **RN08:** _(FTE-001)_ Excluir um Projeto exclui também as suas Análises, após confirmação do usuário. Regra provisória do MVP, a revisar quando houver análises reais.
- ~~**RN09:** _(FTE-001, SPEC-009)_ Não é possível editar um Projeto enquanto houver um Ciclo de FUP aberto. Passa a valer na sprint que criar o Ciclo de FUP; não é implementada na Sprint 01.~~ Substituída pela RN30.
- ~~**RN10:** _(FTE-001, SPEC-007)_ Os links da página, de Stakeholders e de Roadmap de um Projeto devem ser diferentes entre si. O nome do Projeto tem até 120 caracteres e a descrição até 1.000.~~ Substituída pela RN16.
- **RN11:** _(FTE-003)_ A aprovação de uma Análise pode ser desfeita enquanto o Ciclo de FUP estiver aberto: a Análise volta para rascunho ("Para revisar") e a data de aprovação é apagada. Ciclo de FUP finalizado não é reaberto, e suas Análises não podem ter a aprovação desfeita.
- **RN12:** _(FTE-003)_ Um Projeto pode participar de mais de um Ciclo de FUP aberto ao mesmo tempo; cada Ciclo tem a sua própria Análise do Projeto.
- **RN13:** _(FTE-004, D12, D3)_ O Projeto guarda nome, descrição e analista responsável. Cada Trimestre do projeto (ano + Q1 a Q4) guarda os IDs do Notion de 4 links (página, Stakeholders, Roadmap e Evoluções), extraídos pela aplicação, sem LLM. O link informado não é guardado.
- **RN14:** _(FTE-004, D12)_ Nome, descrição e analista são obrigatórios para salvar um Projeto. Ano, trimestre e os 4 links são obrigatórios para salvar um Trimestre; a tabela de Evoluções pode estar vazia.
- **RN15:** _(FTE-004, D12)_ Ano + trimestre não se repete no mesmo Projeto. Não pode haver dois Trimestres com a mesma página do Notion. O nome do Projeto pode se repetir.
- **RN16:** _(FTE-004, D12)_ Os 4 links de um Trimestre devem ser diferentes entre si. O nome do Projeto tem até 120 caracteres e a descrição até 1.000.
- **RN17:** _(FTE-004, D4)_ Ao salvar um Trimestre, a aplicação confere se a integração acessa cada link e se as tabelas de Evoluções e de Entregas têm os campos esperados. Link sem acesso é recusado com mensagem que diz qual página conectar à integração; campo faltando é indicado pelo nome.
- **RN18:** _(FTE-004)_ Editar um Trimestre não é bloqueado por Ciclo de FUP aberto. A RN30 vale para os dados do Projeto.
- **RN19:** _(FTE-005, D12)_ O Ciclo de FUP usa, de cada Projeto, o Trimestre que contém a data de referência do ciclo. Projeto sem Trimestre para essa data não pode ser selecionado, e o analista é avisado.
- **RN20:** _(FTE-006, D4)_ Status, prioridade, prazo, replanejamento e data de entrega pertencem à Entrega, não ao card semanal. O status do épico não vai para a FUP.
- **RN21:** _(FTE-006, D4)_ "Mudou no período" usa a data de edição registrada pelo Notion, nunca uma data digitada. Toda Entrega ainda não entregue entra na análise, mesmo sem card no período.
- **RN22:** _(FTE-007)_ Comparações de atraso e replanejamento partem sempre do prazo da Entrega (o replanejado, se houver), nunca da data de criação do card.
- **RN23:** _(FTE-007, D3, D13)_ Quem julga e aponta atraso, replanejamento, entrega sem atualização, entregue sem data de entrega e épico com Prazo sem início ou fim é o LLM. A aplicação só estrutura os dados e marca o que está vazio.
- **RN24:** _(FTE-007)_ A FUP mostra o status atual de cada Entrega. Mudanças intermediárias entre duas FUPs ficam só no Notion.
- **RN25:** _(FTE-007)_ O quadro de entregas é ordenado por status (Entregue, Em homologação, Em andamento, Parado, Backlog) e, dentro de cada status, por prioridade (Crítica, Alta, Média, Baixa).
- ~~**RN26:** _(FTE-007)_ No roadmap da FUP, cada épico é uma barra posicionada pelo início e fim do Prazo nos 3 meses do trimestre; os épicos mais curtos vêm primeiro; uma marca indica a data de hoje.~~ Substituída pela RN32.
- **RN27:** _(FTE-007)_ O backlog da FUP lista os épicos com status Backlog no Roadmap: nome vindo do Notion e descrição escrita pelo agente redator.
- **RN28:** _(FTE-007, FTE-008)_ O que é destaque e o que é outra entrega é julgado pelo agente, não por regra fixa de prioridade. Com mais de 6 entregas, o redator é mais objetivo nos destaques para o report caber no Canva.
- **RN29:** _(FTE-008)_ Gerar a análise novamente substitui o rascunho anterior; só a última versão é guardada.
- **RN30:** _(FTE-005, SPEC-017)_ Não é possível editar os dados de um Projeto (nome, descrição, analista) enquanto ele estiver em um Ciclo de FUP aberto. Projetos fora dos ciclos abertos continuam editáveis. Substitui a RN09.
- **RN31:** _(FTE-007, SPEC-023)_ "Gerar todas as análises" do Ciclo de FUP gera só os Projetos do ciclo que ainda não têm Análise gerada; os que já têm Análise gerada ou aprovada são mantidos. Para gerar de novo um Projeto, usa-se o botão do Projeto (RN29). Análise aprovada nunca é gerada de novo.
- **RN32:** _(SPEC-027)_ No roadmap da FUP, cada épico é uma barra posicionada pelo início e fim do Prazo nos 3 meses do trimestre. As barras são ordenadas de cima para baixo pela data de início (mais cedo primeiro); com a mesma data de início, a de menor duração vem primeiro. Uma marca indica a data de hoje. Substitui a RN26.
- **RN33:** _(SPEC-027)_ O quadro de entregas da FUP comporta até 10 entregas. A aplicação remove as linhas não usadas e aproxima os blocos abaixo do quadro. Com mais de 10 entregas, o report não é gerado e o analista é avisado.
- **RN34:** _(SPEC-027)_ O report do Ciclo de FUP é um único design no Canva, com uma página por Projeto, na ordem do ciclo. Só pode ser gerado quando todas as Análises do ciclo estão aprovadas. O Ciclo só é finalizado com o report gerado.
- **RN35:** _(SPEC-027)_ Desfazer a aprovação de uma Análise depois que o report foi gerado apaga o link do report no Ciclo; o design antigo continua no Canva. Com todas as análises aprovadas de novo, o report é gerado outra vez. Complementa a RN11.
- **RN36:** _(FTE-011, SPEC-033)_ Cada item escrito pelo redator (título e descrição de destaque, outra entrega, título e descrição de próximo passo, descrição do backlog) respeita o limite de caracteres do seu campo no modelo da FUP, medido no modelo v2. O redator recebe os limites e a aplicação confere o tamanho sem LLM. Item acima do limite é reescrito uma vez; se ainda passar, a análise não é gerada e o analista vê o campo, o item e o tamanho. Nunca se corta texto.
