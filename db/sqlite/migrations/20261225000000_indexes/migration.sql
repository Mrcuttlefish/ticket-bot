-- CreateIndex
CREATE INDEX "archivedMessages_ticketId_createdAt_idx" ON "archivedMessages"("ticketId", "createdAt");

-- CreateIndex
CREATE INDEX "categories_guildId_idx" ON "categories"("guildId");

-- CreateIndex
CREATE INDEX "feedback_guildId_idx" ON "feedback"("guildId");

-- CreateIndex
CREATE INDEX "questions_categoryId_idx" ON "questions"("categoryId");

-- CreateIndex
CREATE INDEX "questionAnswers_ticketId_idx" ON "questionAnswers"("ticketId");

-- CreateIndex
CREATE INDEX "questionAnswers_questionId_idx" ON "questionAnswers"("questionId");

-- CreateIndex
CREATE INDEX "tickets_categoryId_open_idx" ON "tickets"("categoryId", "open");

-- CreateIndex
CREATE INDEX "tickets_createdById_open_idx" ON "tickets"("createdById", "open");

-- CreateIndex
CREATE INDEX "tickets_referencesTicketId_idx" ON "tickets"("referencesTicketId");

-- CreateIndex
CREATE INDEX "tickets_channelDeleteAt_idx" ON "tickets"("channelDeleteAt");

