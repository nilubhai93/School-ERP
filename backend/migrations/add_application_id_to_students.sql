-- Migration: Add application_id to students table
-- Purpose: Create direct link between students and their admission applications
-- Date: 2026-02-08
-- Issue: Payment receipt query fails due to email-based joins

-- Add application_id column to students table
ALTER TABLE students 
ADD COLUMN IF NOT EXISTS application_id INT NULL AFTER user_id,
ADD CONSTRAINT fk_students_application 
    FOREIGN KEY (application_id) 
    REFERENCES student_applications(id) 
    ON DELETE SET NULL;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_students_application_id ON students(application_id);

-- Backfill existing records by matching phone and name
-- This helps existing admitted students to be linked to their applications
UPDATE students s
INNER JOIN student_applications sa 
    ON s.phone = sa.phone 
    AND s.student_name = sa.student_name
    AND s.class = sa.class
    AND sa.status = 'admitted'
SET s.application_id = sa.id
WHERE s.application_id IS NULL;
