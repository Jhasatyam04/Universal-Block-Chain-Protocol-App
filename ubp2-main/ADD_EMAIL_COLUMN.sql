-- Add email column to contact_submissions table
ALTER TABLE contact_submissions 
ADD COLUMN IF NOT EXISTS email TEXT;

-- Make email required for future submissions (optional - remove NOT NULL if you want to keep old data)
-- ALTER TABLE contact_submissions ALTER COLUMN email SET NOT NULL;
