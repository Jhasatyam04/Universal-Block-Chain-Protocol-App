-- Add network column to ubp_payments table for multi-chain support
-- Run this SQL in your Supabase SQL Editor

ALTER TABLE ubp_payments ADD COLUMN IF NOT EXISTS network TEXT DEFAULT 'mainnet';

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_payments_network ON ubp_payments(network);

-- Update existing records to have 'mainnet' as default (for Solana transactions)
UPDATE ubp_payments SET network = 'mainnet' WHERE network IS NULL;

-- Verify the column was added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'ubp_payments' AND column_name = 'network';
