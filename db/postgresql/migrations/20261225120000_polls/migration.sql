-- Polls (/poll and the dashboard). Two new tables; nothing existing changes.

-- CreateTable
CREATE TABLE "polls" (
    "anonymous" BOOLEAN NOT NULL,
    "channelId" VARCHAR(19) NOT NULL,
    "closedAt" TIMESTAMP(3),
    "closedById" VARCHAR(19),
    "closesAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" VARCHAR(19) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedById" VARCHAR(19),
    "guildId" VARCHAR(19) NOT NULL,
    "id" TEXT NOT NULL,
    "maxChoices" INTEGER NOT NULL DEFAULT 1,
    "messageId" VARCHAR(19),
    "options" JSONB NOT NULL,
    "question" VARCHAR(300) NOT NULL,
    "results" TEXT NOT NULL DEFAULT 'LIVE',

    CONSTRAINT "polls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "poll_votes" (
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "option" INTEGER NOT NULL,
    "pollId" TEXT NOT NULL,
    "userId" VARCHAR(19) NOT NULL,

    CONSTRAINT "poll_votes_pkey" PRIMARY KEY ("pollId","userId","option")
);

-- CreateIndex
CREATE INDEX "polls_guildId_createdAt_idx" ON "polls"("guildId", "createdAt");

-- CreateIndex
CREATE INDEX "polls_closedAt_closesAt_idx" ON "polls"("closedAt", "closesAt");

-- AddForeignKey
ALTER TABLE "polls" ADD CONSTRAINT "polls_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "guilds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "poll_votes" ADD CONSTRAINT "poll_votes_pollId_fkey" FOREIGN KEY ("pollId") REFERENCES "polls"("id") ON DELETE CASCADE ON UPDATE CASCADE;

