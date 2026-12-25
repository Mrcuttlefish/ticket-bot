-- Polls (/poll and the dashboard). Two new tables; nothing existing changes.

-- CreateTable
CREATE TABLE `polls` (
    `anonymous` BOOLEAN NOT NULL,
    `channelId` VARCHAR(19) NOT NULL,
    `closedAt` DATETIME(3) NULL,
    `closedById` VARCHAR(19) NULL,
    `closesAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdById` VARCHAR(19) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedById` VARCHAR(19) NULL,
    `guildId` VARCHAR(19) NOT NULL,
    `id` VARCHAR(191) NOT NULL,
    `maxChoices` INTEGER NOT NULL DEFAULT 1,
    `messageId` VARCHAR(19) NULL,
    `options` JSON NOT NULL,
    `question` VARCHAR(300) NOT NULL,
    `results` VARCHAR(191) NOT NULL DEFAULT 'LIVE',

    INDEX `polls_guildId_createdAt_idx`(`guildId`, `createdAt`),
    INDEX `polls_closedAt_closesAt_idx`(`closedAt`, `closesAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `poll_votes` (
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `option` INTEGER NOT NULL,
    `pollId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(19) NOT NULL,

    PRIMARY KEY (`pollId`, `userId`, `option`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `polls` ADD CONSTRAINT `polls_guildId_fkey` FOREIGN KEY (`guildId`) REFERENCES `guilds`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `poll_votes` ADD CONSTRAINT `poll_votes_pollId_fkey` FOREIGN KEY (`pollId`) REFERENCES `polls`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

