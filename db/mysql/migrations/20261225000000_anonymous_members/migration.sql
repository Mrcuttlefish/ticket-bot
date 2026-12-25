-- Anonymous members (tickets opened without showing who opened them) and optional anonymous staff replies.
-- Off for existing categories; existing tickets and messages don't change.

-- AlterTable
ALTER TABLE `categories` ADD COLUMN `anonymousCreator` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `tickets` ADD COLUMN `anonymousCreatorId` VARCHAR(19) NULL;

-- AlterTable
ALTER TABLE `archivedMessages` ADD COLUMN `realAuthorId` VARCHAR(19) NULL;

-- CreateIndex
CREATE INDEX `tickets_anonymousCreatorId_idx` ON `tickets`(`anonymousCreatorId`);
