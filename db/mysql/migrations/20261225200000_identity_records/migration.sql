-- Who the anonymous people in deleted tickets and polls were. Not linked to the server's data, so that deleting it doesn't
-- delete these.

-- CreateTable
CREATE TABLE `identity_records` (
    `createdAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deletedById` VARCHAR(19) NOT NULL,
    `guildId` VARCHAR(19) NOT NULL,
    `id` VARCHAR(191) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `option` INTEGER NULL,
    `recordId` VARCHAR(191) NOT NULL,
    `reference` VARCHAR(191) NULL,
    `userId` VARCHAR(19) NOT NULL,

    INDEX `identity_records_guildId_idx`(`guildId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
