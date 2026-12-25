-- Who the anonymous people in deleted tickets and polls were. Not linked to the server's data, so that deleting it doesn't
-- delete these.

-- CreateTable
CREATE TABLE "identity_records" (
    "createdAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedById" VARCHAR(19) NOT NULL,
    "guildId" VARCHAR(19) NOT NULL,
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "option" INTEGER,
    "recordId" TEXT NOT NULL,
    "reference" TEXT,
    "userId" VARCHAR(19) NOT NULL,

    CONSTRAINT "identity_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "identity_records_guildId_idx" ON "identity_records"("guildId");
