-- Create contact_submissions table if it doesn't exist
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT NOT NULL,
  order_amount TEXT NOT NULL,
  message TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_contact_submissions_submitted_at 
ON contact_submissions(submitted_at DESC);

-- Enable Row Level Security
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow service role to insert contact submissions" ON contact_submissions;
DROP POLICY IF EXISTS "Allow service role to read contact submissions" ON contact_submissions;
DROP POLICY IF EXISTS "Allow service role full access" ON contact_submissions;

-- Allow service role (backend) to insert
CREATE POLICY "Allow service role to insert contact submissions"
ON contact_submissions
FOR INSERT
TO authenticated, anon, service_role
WITH CHECK (true);

-- Allow service role (backend) to read
CREATE POLICY "Allow service role to read contact submissions"
ON contact_submissions
FOR SELECT
TO authenticated, anon, service_role
USING (true);

-- Allow service role to update and delete (for admin purposes)
CREATE POLICY "Allow service role full access"
ON contact_submissions
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
