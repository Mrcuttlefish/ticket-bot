-- Staff stay anonymous in tickets that were in an anonymous category, after the category's setting is turned off or the
-- ticket is moved. Tickets in categories that are anonymous now are included.
-- Also keeps who sent each anonymous reply, by the ID of the message people can see, even when the archive is off.

-- AlterTable
ALTER TABLE "tickets" ADD COLUMN "anonymousStaff" BOOLEAN NOT NULL DEFAULT false;

-- Existing tickets
UPDATE "tickets" SET "anonymousStaff" = true WHERE "categoryId" IN (SELECT "id" FROM "categories" WHERE "anonymous" = true);

-- CreateTable
CREATE TABLE "anonymous_replies" (
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticketId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "anonymous_replies_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "tickets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "anonymous_replies_ticketId_idx" ON "anonymous_replies"("ticketId");
