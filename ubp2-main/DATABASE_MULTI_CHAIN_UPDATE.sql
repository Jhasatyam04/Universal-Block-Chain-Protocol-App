-- Multi-Chain Database Updates for BNB Chain Support
-- Run this SQL in your Supabase SQL Editor AFTER the initial setup

-- =====================================================
-- OPTION 1: Keep unique twitter_handle (one profile across all networks)
-- =====================================================
-- Current setup: twitter_handle is UNIQUE
-- This means @alice can only be claimed once, either on Solana OR BNB Chain
-- No changes needed if you want this behavior


-- =====================================================
-- OPTION 2: Allow same handle on multiple networks
-- =====================================================
-- Run this if you want users to claim @alice on BOTH Solana AND BNB Chain

-- Step 1: Drop the existing unique constraint
ALTER TABLE ubp_profiles DROP CONSTRAINT IF EXISTS ubp_profiles_twitter_handle_key;

-- Step 2: Add composite unique constraint (handle + network)
ALTER TABLE ubp_profiles ADD CONSTRAINT ubp_profiles_twitter_handle_network_key 
  UNIQUE (twitter_handle, network);

-- Step 3: Create index for fast lookups by handle (still needed for resolution)
CREATE INDEX IF NOT EXISTS idx_profiles_handle_network ON ubp_profiles(twitter_handle, network);


-- =====================================================
-- Update Payment Table for Multi-Chain Support
-- =====================================================

-- Add network field to payments table
ALTER TABLE ubp_payments ADD COLUMN IF NOT EXISTS network TEXT DEFAULT 'mainnet';

-- Update asset field to support BNB
-- The asset field can now be 'SOL', 'BNB', or token symbols in the future
ALTER TABLE ubp_payments ALTER COLUMN asset DROP DEFAULT;
ALTER TABLE ubp_payments ALTER COLUMN asset SET DEFAULT 'SOL';

-- Update transaction_signature to support both Solana and BNB tx hashes
-- Solana: base58 ~88 chars
-- BNB: 0x... 66 chars
-- Keep it as TEXT (already supports both)

-- Add index on network for filtering
CREATE INDEX IF NOT EXISTS idx_payments_network ON ubp_payments(network);

-- Update the payment stats function to include network breakdown
CREATE OR REPLACE FUNCTION get_payment_stats()
RETURNS TABLE (
  total_payments BIGINT,
  total_volume DECIMAL,
  successful_payments BIGINT,
  failed_payments BIGINT,
  pending_payments BIGINT,
  solana_payments BIGINT,
  bnb_payments BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_payments,
    COALESCE(SUM(amount), 0)::DECIMAL AS total_volume,
    COUNT(*) FILTER (WHERE status = 'confirmed')::BIGINT AS successful_payments,
    COUNT(*) FILTER (WHERE status = 'failed')::BIGINT AS failed_payments,
    COUNT(*) FILTER (WHERE status = 'pending')::BIGINT AS pending_payments,
    COUNT(*) FILTER (WHERE network IN ('mainnet', 'devnet'))::BIGINT AS solana_payments,
    COUNT(*) FILTER (WHERE network IN ('bnb', 'bnb-mainnet', 'bnb-testnet'))::BIGINT AS bnb_payments
  FROM ubp_payments;
END;
$$ LANGUAGE plpgsql;


-- =====================================================
-- Validation: Check multi-chain profiles
-- =====================================================

-- Query to see if you have any duplicate handles across networks
-- (Run this BEFORE changing the unique constraint)
SELECT 
  twitter_handle,
  COUNT(*) as profile_count,
  ARRAY_AGG(DISTINCT network) as networks
FROM ubp_profiles
WHERE is_active = true
GROUP BY twitter_handle
HAVING COUNT(*) > 1;


-- =====================================================
-- Migration Notes
-- =====================================================

-- IMPORTANT: Choose OPTION 1 or OPTION 2 based on your requirements:
--
-- OPTION 1 (Current): One Twitter handle = One profile total
-- - @alice can be claimed on Solana OR BNB Chain, but not both
-- - Simpler for users (one UBP link per person)
-- - Less confusion
--
-- OPTION 2 (Multi-network): One Twitter handle = Multiple profiles (one per network)
-- - @alice can be claimed on Solana AND BNB Chain separately
-- - More flexibility for users
-- - UBP resolution needs to specify network or return multiple results
-- - Need to update resolver to handle multiple profiles
--
-- Current implementation assumes OPTION 1 (simpler approach)
-- If you want OPTION 2, also update /api/profiles/get to:
-- 1. Accept optional ?network parameter
-- 2. Return multiple profiles if network not specified
-- 3. Update frontend to show network selection when resolving
