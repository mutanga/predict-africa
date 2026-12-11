-- Phase 1: additive MySQL foundation. Applied to the existing managed database on 2026-12-10.
-- Generated via drizzle-kit, then normalized for idempotent manual application.
-- Apply through the approved webdev SQL execution path, never db:push.
-- Requires the existing users table; leaves all legacy data/tables unchanged.
-- PP are free, non-purchasable, non-transferable, non-redeemable and have no monetary value.

CREATE TABLE IF NOT EXISTS `predictPointWallets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `amount` int NOT NULL DEFAULT 10000,
  `currency` enum('PP') NOT NULL DEFAULT 'PP',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `predictPointWallets_id` PRIMARY KEY (`id`),
  CONSTRAINT `predictPointWallets_user_unique` UNIQUE (`userId`),
  CONSTRAINT `predictPointWallets_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `predictPointWallets_nonnegative` CHECK (`amount` >= 0)
) ENGINE=InnoDB;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `predictPointPredictions` (
  `id` varchar(36) NOT NULL,
  `userId` int NOT NULL,
  `marketId` varchar(100) NOT NULL,
  `outcome` enum('yes','no') NOT NULL,
  `stake` int NOT NULL,
  `probability` double NULL,
  `probabilitySource` enum('user_estimate') NOT NULL DEFAULT 'user_estimate',
  `demonstration` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `predictPointPredictions_id` PRIMARY KEY (`id`),
  CONSTRAINT `predictPointPredictions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `predictPointPredictions_stake_range` CHECK (`stake` BETWEEN 1 AND 1000),
  CONSTRAINT `predictPointPredictions_probability_range` CHECK (`probability` IS NULL OR `probability` BETWEEN 0 AND 100),
  INDEX `predictPointPredictions_user_created_idx` (`userId`,`createdAt`),
  INDEX `predictPointPredictions_market_idx` (`marketId`)
) ENGINE=InnoDB;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `predictPointLedger` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `type` enum('welcome_grant','prediction') NOT NULL,
  `amount` int NOT NULL,
  `balanceBefore` int NOT NULL,
  `balanceAfter` int NOT NULL,
  `currency` enum('PP') NOT NULL DEFAULT 'PP',
  `reference` varchar(100) NOT NULL,
  `predictionId` varchar(36) NULL,
  `description` varchar(255) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `predictPointLedger_id` PRIMARY KEY (`id`),
  CONSTRAINT `predictPointLedger_reference_unique` UNIQUE (`reference`),
  CONSTRAINT `predictPointLedger_userId_predictPointWallets_userId_fk` FOREIGN KEY (`userId`) REFERENCES `predictPointWallets` (`userId`) ON DELETE RESTRICT,
  CONSTRAINT `predictPointLedger_predictionId_predictPointPredictions_id_fk` FOREIGN KEY (`predictionId`) REFERENCES `predictPointPredictions` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `predictPointLedger_balances_nonnegative` CHECK (`balanceBefore` >= 0 AND `balanceAfter` >= 0),
  CONSTRAINT `predictPointLedger_balanced` CHECK (`balanceAfter` = `balanceBefore` + `amount`),
  CONSTRAINT `predictPointLedger_type_amount` CHECK (
    (`type` = 'welcome_grant' AND `amount` = 10000 AND `balanceBefore` = 0 AND `balanceAfter` = 10000 AND `predictionId` IS NULL)
    OR (`type` = 'prediction' AND `amount` BETWEEN -1000 AND -1 AND `predictionId` IS NOT NULL)
  ),
  INDEX `predictPointLedger_user_created_idx` (`userId`,`createdAt`),
  INDEX `predictPointLedger_prediction_idx` (`predictionId`)
) ENGINE=InnoDB;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `enterpriseEnquiries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(320) NOT NULL,
  `organisation` varchar(180) NOT NULL,
  `interest` varchar(120) NOT NULL,
  `message` text NOT NULL,
  `consent` boolean NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `enterpriseEnquiries_id` PRIMARY KEY (`id`),
  CONSTRAINT `enterpriseEnquiries_consent_required` CHECK (`consent` = true),
  INDEX `enterpriseEnquiries_created_idx` (`createdAt`)
) ENGINE=InnoDB;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `foundationFeatureFlags` (
  `id` int NOT NULL AUTO_INCREMENT,
  `countryCode` varchar(2) NOT NULL DEFAULT '*',
  `product` varchar(64) NOT NULL DEFAULT '*',
  `realMoney` boolean NOT NULL DEFAULT false,
  `enabled` boolean NOT NULL DEFAULT false,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `foundationFeatureFlags_id` PRIMARY KEY (`id`),
  CONSTRAINT `foundationFeatureFlags_scope_unique` UNIQUE (`countryCode`,`product`),
  CONSTRAINT `foundationFeatureFlags_real_money_disabled` CHECK (`realMoney` = false AND `enabled` = false)
) ENGINE=InnoDB;
--> statement-breakpoint
INSERT INTO `foundationFeatureFlags` (`countryCode`,`product`,`realMoney`,`enabled`)
VALUES ('*','*',false,false)
ON DUPLICATE KEY UPDATE `realMoney` = false, `enabled` = false;
