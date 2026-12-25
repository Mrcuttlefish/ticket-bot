-- Polls (/poll and the dashboard). Two new tables; nothing existing changes.

-- CreateTable
CREATE TABLE "polls" (
    "anonymous" BOOLEAN NOT NULL,
    "channelId" TEXT NOT NULL,
    "closedAt" DATETIME,
    "closedById" TEXT,
    "closesAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT NOT NULL,
    "deletedAt" DATETIME,
    "deletedById" TEXT,
    "guildId" TEXT NOT NULL,
    "id" TEXT NOT NULL PRIMARY KEY,
    "maxChoices" INTEGER NOT NULL DEFAULT 1,
    "messageId" TEXT,
    "options" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "results" TEXT NOT NULL DEFAULT 'LIVE',
    CONSTRAINT "polls_guildId_fkey" FOREIGN KEY ("guildId") REFERENCES "guilds" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "poll_votes" (
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "option" INTEGER NOT NULL,
    "pollId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    PRIMARY KEY ("pollId", "userId", "option"),
    CONSTRAINT "poll_votes_pollId_fkey" FOREIGN KEY ("pollId") REFERENCES "polls" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "polls_guildId_createdAt_idx" ON "polls"("guildId", "createdAt");

-- CreateIndex
CREATE INDEX "polls_closedAt_closesAt_idx" ON "polls"("closedAt", "closesAt");

