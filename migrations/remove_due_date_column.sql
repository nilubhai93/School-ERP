-- Migration: Remove due_date column from fee_records table
-- Created: 2026-02-07
-- Description: Removing due_date column as the system no longer tracks payment due dates

-- Execute this migration in your MySQL/MariaDB database

USE school_erp;

-- Remove due_date column from fee_records table
ALTER TABLE `fee_records` 
  DROP COLUMN `due_date`;

-- Optional: Also remove 'overdue' from status enum since we no longer need it
ALTER TABLE `fee_records` 
  MODIFY COLUMN `status` ENUM('pending', 'paid') DEFAULT 'pending';

-- Migration completed successfully
-- The fee_records table no longer has due_date tracking
