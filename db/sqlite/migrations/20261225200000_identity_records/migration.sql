-- Who the anonymous people in deleted tickets and polls were. Not linked to the server's data, so that deleting it doesn't
-- delete these.

-- CreateTable
CREATE TABLE "identity_records" (
    "createdAt" DATETIME NOT NULL,
    "deletedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedById" TEXT NOT NULL,
    "guildId" TEXT NOT NULL,
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "option" INTEGER,
    "recordId" TEXT NOT NULL,
    "reference" TEXT,
    "userId" TEXT NOT NULL
);

-- CreateIndex
CREATE INDEX "identity_records_guildId_idx" ON "identity_records"("guildId");
