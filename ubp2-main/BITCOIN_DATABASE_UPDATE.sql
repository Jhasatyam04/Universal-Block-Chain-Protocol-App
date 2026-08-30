-- ============================================================================
-- Bitcoin Chain Database Update
-- ============================================================================
-- This migration adds Bitcoin (BTC) support to the UBP platform
-- Run this SQL in your Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- Step 1: Update wallet_address_format constraint
-- ============================================================================

-- Drop the existing wallet address format constraint
ALTER TABLE ubp_profile_wallets DROP CONSTRAINT IF EXISTS wallet_address_format;

-- Add new constraint that includes Bitcoin address formats
ALTER TABLE ubp_profile_wallets ADD CONSTRAINT wallet_address_format CHECK (
  -- Solana addresses (base58, 32-44 chars)
  (network IN ('solana') AND length(wallet_address) BETWEEN 32 AND 44) OR
  
  -- EVM addresses (Ethereum, BNB Chain)
  (network IN ('bnb-mainnet', 'bnb-testnet', 'ethereum', 'eth-mainnet') AND wallet_address ~ '^0x[a-fA-F0-9]{40}$') OR
  
  -- Bitcoin addresses (Legacy: 1..., P2SH: 3..., Bech32: bc1...)
  (network IN ('btc-mainnet', 'bitcoin') AND wallet_address ~ '^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,62}$')
);

-- ============================================================================
-- Step 2: Update payment stats function (if exists)
-- ============================================================================

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS get_payment_stats();

-- Create updated payment stats function with Bitcoin support
CREATE OR REPLACE FUNCTION get_payment_stats()
RETURNS TABLE (
  total_payments BIGINT,
  total_volume DECIMAL,
  successful_payments BIGINT,
  failed_payments BIGINT,
  pending_payments BIGINT,
  solana_payments BIGINT,
  bnb_payments BIGINT,
  eth_payments BIGINT,
  btc_payments BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_payments,
    COALESCE(SUM(amount), 0)::DECIMAL AS total_volume,
    COUNT(*) FILTER (WHERE status = 'confirmed')::BIGINT AS successful_payments,
    COUNT(*) FILTER (WHERE status = 'failed')::BIGINT AS failed_payments,
    COUNT(*) FILTER (WHERE status = 'pending')::BIGINT AS pending_payments,
    COUNT(*) FILTER (WHERE network IN ('mainnet', 'devnet', 'solana'))::BIGINT AS solana_payments,
    COUNT(*) FILTER (WHERE network IN ('bnb', 'bnb-mainnet', 'bnb-testnet'))::BIGINT AS bnb_payments,
    COUNT(*) FILTER (WHERE network IN ('eth', 'ethereum', 'eth-mainnet', 'eth-sepolia'))::BIGINT AS eth_payments,
    COUNT(*) FILTER (WHERE network IN ('btc', 'bitcoin', 'btc-mainnet'))::BIGINT AS btc_payments
  FROM ubp_payments;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Step 3: Update example data comments
-- ============================================================================

-- Example Bitcoin wallet insertion (for reference)
-- INSERT INTO ubp_profile_wallets (profile_id, wallet_address, network, wallet_type, is_primary)
-- VALUES (
--   (SELECT id FROM ubp_profiles WHERE twitter_handle = 'satoshi'),
--   'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
--   'btc-mainnet',
--   'leather',
--   TRUE
-- );

-- ============================================================================
-- Step 4: Validation queries
-- ============================================================================

-- Check all networks in use
SELECT DISTINCT network, COUNT(*) as wallet_count
FROM ubp_profile_wallets
GROUP BY network
ORDER BY wallet_count DESC;

-- Check all wallet types in use
SELECT DISTINCT wallet_type, COUNT(*) as count
FROM ubp_profile_wallets
GROUP BY wallet_type
ORDER BY count DESC;

-- Check Bitcoin wallets specifically
SELECT 
  p.twitter_handle,
  w.wallet_address,
  w.network,
  w.wallet_type,
  w.is_primary,
  w.created_at
FROM ubp_profiles p
JOIN ubp_profile_wallets w ON p.id = w.profile_id
WHERE w.network IN ('btc-mainnet', 'bitcoin')
ORDER BY w.created_at DESC;

-- ============================================================================
-- Migration Notes
-- ============================================================================

/*
BITCOIN SUPPORT ADDED:

1. Address Formats Supported:
   - Legacy (P2PKH): 1... (e.g., 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa)
   - P2SH (Nested SegWit): 3... (e.g., 3J98t1WpEZ73CNmYviecrnyiWrnqRhWNLy)
   - Bech32 (Native SegWit): bc1... (e.g., bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh)

2. Network Values:
   - Use 'btc-mainnet' for Bitcoin Mainnet
   - Future: 'btc-testnet' for Bitcoin Testnet

3. Wallet Types:
   - 'leather' (Leather Wallet - formerly Hiro)
   - 'xverse' (Xverse Wallet)
   - 'unisat' (Unisat Wallet)
   - 'okx' (OKX Wallet)

4. Payment Stats:
   - Added btc_payments field to track Bitcoin transactions
   - Works with existing payment tracking system

5. Backwards Compatible:
   - Existing Solana, BNB, and Ethereum wallets continue to work
   - No data migration required for existing profiles

DEPLOYMENT CHECKLIST:
- [ ] Run this SQL in Supabase SQL Editor
- [ ] Verify constraint was updated (check wallet_address_format)
- [ ] Test Bitcoin wallet creation via API
- [ ] Verify payment stats function returns btc_payments
- [ ] Test UBP profile creation with Bitcoin address

PLATFORM FEE WALLET:
Bitcoin: bc1q7x44mr857acyskl9da6ynj3ycac9tqj4sx5rhz

TESTING:
1. Create profile with Bitcoin address
2. Link Bitcoin wallet to existing profile
3. Send Bitcoin transaction
4. Verify payment recorded with network='btc-mainnet'
*/
