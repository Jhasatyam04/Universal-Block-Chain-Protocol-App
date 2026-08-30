-- UBP Payment System Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Create the payments table for tracking Solana transactions
CREATE TABLE IF NOT EXISTS ubp_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Transaction details
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL,
  amount DECIMAL(20, 9) NOT NULL,
  asset TEXT NOT NULL DEFAULT 'SOL',
  memo TEXT,
  
  -- Blockchain details
  transaction_signature TEXT UNIQUE,
  blockhash TEXT,
  slot BIGINT,
  
  -- Status tracking
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  error_message TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  
  -- Metadata
  ubp_string TEXT,
  user_agent TEXT,
  ip_address TEXT
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_payments_sender ON ubp_payments(sender);
CREATE INDEX IF NOT EXISTS idx_payments_recipient ON ubp_payments(recipient);
CREATE INDEX IF NOT EXISTS idx_payments_status ON ubp_payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON ubp_payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_tx_signature ON ubp_payments(transaction_signature);

-- Create a view for recent successful payments
CREATE OR REPLACE VIEW recent_successful_payments AS
SELECT 
  id,
  sender,
  recipient,
  amount,
  asset,
  memo,
  transaction_signature,
  confirmed_at
FROM ubp_payments
WHERE status = 'confirmed'
ORDER BY confirmed_at DESC
LIMIT 100;

-- Optional: Enable Row Level Security (RLS)
-- Uncomment these lines if you want to add RLS policies later
-- ALTER TABLE ubp_payments ENABLE ROW LEVEL SECURITY;

-- Example RLS policy: Users can view their own payments (sender or recipient)
-- CREATE POLICY "Users can view their own payments" ON ubp_payments
--   FOR SELECT
--   USING (sender = auth.jwt() ->> 'wallet_address' OR recipient = auth.jwt() ->> 'wallet_address');

-- Create a function to get payment statistics
CREATE OR REPLACE FUNCTION get_payment_stats()
RETURNS TABLE (
  total_payments BIGINT,
  total_volume DECIMAL,
  successful_payments BIGINT,
  failed_payments BIGINT,
  pending_payments BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_payments,
    COALESCE(SUM(amount), 0)::DECIMAL AS total_volume,
    COUNT(*) FILTER (WHERE status = 'confirmed')::BIGINT AS successful_payments,
    COUNT(*) FILTER (WHERE status = 'failed')::BIGINT AS failed_payments,
    COUNT(*) FILTER (WHERE status = 'pending')::BIGINT AS pending_payments
  FROM ubp_payments;
END;
$$ LANGUAGE plpgsql;
