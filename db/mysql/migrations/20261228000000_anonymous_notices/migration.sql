-- Servers can use their own text for the notices on anonymous polls and tickets. Empty (null) keeps the normal text.

-- AlterTable
ALTER TABLE `guilds` ADD COLUMN `anonymousPollNotice` TEXT NULL,
    ADD COLUMN `anonymousTicketNotice` TEXT NULL;
