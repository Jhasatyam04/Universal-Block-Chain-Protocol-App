-- ============================================================================
-- Ethereum Support Update for UBP Database
-- ============================================================================
-- This updates the database schema to support 'eth-mainnet' network
-- Run this SQL in your Supabase SQL Editor
-- ============================================================================

-- Update the wallet_address_format constraint to include 'eth-mainnet'
ALTER TABLE ubp_profile_wallets 
DROP CONSTRAINT IF EXISTS wallet_address_format;

ALTER TABLE ubp_profile_wallets
ADD CONSTRAINT wallet_address_format CHECK (
  (network IN ('solana') AND length(wallet_address) BETWEEN 32 AND 44) OR
  (network IN ('bnb-mainnet', 'bnb-testnet', 'eth-mainnet', 'ethereum') AND wallet_address ~ '^0x[a-fA-F0-9]{40}$')
);

-- Update any existing 'ethereum' network entries to 'eth-mainnet' for consistency
-- (Only run if you have existing ethereum data)
-- UPDATE ubp_profile_wallets 
-- SET network = 'eth-mainnet' 
-- WHERE network = 'ethereum';

-- Update the ubp_payments table to support ETH asset
-- First check if the table has a CHECK constraint on asset
DO $$ 
BEGIN
  -- Try to drop existing asset constraint if it exists
  ALTER TABLE ubp_payments DROP CONSTRAINT IF EXISTS ubp_payments_asset_check;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

-- Add updated constraint to allow SOL, BNB, and ETH
ALTER TABLE ubp_payments
ADD CONSTRAINT ubp_payments_asset_check 
CHECK (asset IN ('SOL', 'BNB', 'ETH'));

-- Add network column to ubp_payments if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'ubp_payments' AND column_name = 'network'
  ) THEN
    ALTER TABLE ubp_payments ADD COLUMN network TEXT;
    
    -- Set default network based on asset for existing records
    UPDATE ubp_payments SET network = 'solana' WHERE asset = 'SOL' AND network IS NULL;
    UPDATE ubp_payments SET network = 'bnb-mainnet' WHERE asset = 'BNB' AND network IS NULL;
    UPDATE ubp_payments SET network = 'eth-mainnet' WHERE asset = 'ETH' AND network IS NULL;
    
    -- Make network NOT NULL after setting defaults
    ALTER TABLE ubp_payments ALTER COLUMN network SET NOT NULL;
  END IF;
END $$;

-- Create index on network column for faster queries
CREATE INDEX IF NOT EXISTS idx_payments_network ON ubp_payments(network);

-- ============================================================================
-- View: Get all wallets for a profile with their balances
-- ============================================================================
CREATE OR REPLACE VIEW profile_wallets_summary AS
SELECT 
  p.id as profile_id,
  p.twitter_handle,
  pw.id as wallet_id,
  pw.wallet_address,
  pw.network,
  pw.wallet_type,
  pw.is_primary,
  pw.created_at,
  -- Count transactions sent from this wallet
  (SELECT COUNT(*) FROM ubp_payments WHERE sender = pw.wallet_address) as transactions_sent,
  -- Count transactions received by this wallet
  (SELECT COUNT(*) FROM ubp_payments WHERE recipient = pw.wallet_address) as transactions_received
FROM ubp_profiles p
JOIN ubp_profile_wallets pw ON p.id = pw.profile_id
ORDER BY p.twitter_handle, pw.is_primary DESC, pw.created_at DESC;

-- ============================================================================
-- Function: Get payment statistics by network
-- ============================================================================
CREATE OR REPLACE FUNCTION get_payment_stats_by_network()
RETURNS TABLE (
  network TEXT,
  total_transactions BIGINT,
  total_volume NUMERIC,
  avg_amount NUMERIC,
  last_24h_count BIGINT,
  last_24h_volume NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.network,
    COUNT(*)::BIGINT as total_transactions,
    COALESCE(SUM(p.amount), 0) as total_volume,
    COALESCE(AVG(p.amount), 0) as avg_amount,
    COUNT(*) FILTER (WHERE p.created_at > NOW() - INTERVAL '24 hours')::BIGINT as last_24h_count,
    COALESCE(SUM(p.amount) FILTER (WHERE p.created_at > NOW() - INTERVAL '24 hours'), 0) as last_24h_volume
  FROM ubp_payments p
  WHERE p.status = 'confirmed'
  GROUP BY p.network
  ORDER BY total_volume DESC;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Test queries to verify Ethereum support
-- ============================================================================

-- Check constraint on ubp_profile_wallets
-- SELECT constraint_name, check_clause 
-- FROM information_schema.check_constraints 
-- WHERE constraint_name = 'wallet_address_format';

-- Check all networks in use
-- SELECT DISTINCT network FROM ubp_profile_wallets;

-- Check payment asset types
-- SELECT DISTINCT asset, network FROM ubp_payments;

-- Get payment stats by network
-- SELECT * FROM get_payment_stats_by_network();

-- ============================================================================
-- SUCCESS! Ethereum (eth-mainnet) support is now enabled
-- ============================================================================
-- You can now:
-- 1. Store Ethereum wallet addresses with network = 'eth-mainnet'
-- 2. Record ETH payments with asset = 'ETH'
-- 3. Track Ethereum transactions alongside Solana and BNB
-- ============================================================================
