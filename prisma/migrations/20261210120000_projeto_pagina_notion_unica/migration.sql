-- SPEC-007 (RN06): não pode haver dois Projetos com a mesma página do Notion.
-- CreateIndex
CREATE UNIQUE INDEX "projeto_notion_page_id_key" ON "projeto"("notion_page_id");
