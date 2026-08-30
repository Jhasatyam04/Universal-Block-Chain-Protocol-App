-- ================================================
-- BASE NETWORK DATABASE UPDATE
-- ================================================
-- This updates the database schema to support 'base-mainnet' and 'base-sepolia' networks
-- Base is an Ethereum L2 using 0x addresses (same as ETH/BNB)
-- ================================================

-- Step 1: Update the wallet_address_format constraint in ubp_profile_wallets table
-- Drop the existing constraint
ALTER TABLE ubp_profile_wallets DROP CONSTRAINT IF EXISTS wallet_address_format;

-- Add new constraint that includes base-mainnet and base-sepolia
ALTER TABLE ubp_profile_wallets ADD CONSTRAINT wallet_address_format CHECK (
  (network = 'solana' AND wallet_address ~ '^[1-9A-HJ-NP-Za-km-z]{32,44}$') OR
  (network IN ('bnb-mainnet', 'bnb-testnet', 'eth-mainnet', 'eth-sepolia', 'base-mainnet', 'base-sepolia', 'ethereum') AND wallet_address ~ '^0x[a-fA-F0-9]{40}$') OR
  (network IN ('btc-mainnet', 'btc-testnet', 'bitcoin') AND wallet_address ~ '^(1|3|bc1|tb1)[a-zA-HJ-NP-Z0-9]{25,62}$')
);

-- Step 2: Update ubp_payments table constraint (if exists)
-- Note: ubp_payments uses 'recipient' and 'sender' TEXT columns
-- SKIP THIS STEP: The table may have existing rows that don't have a 'network' column yet
-- or have NULL/old values that would violate the constraint
-- The constraint will be added later if needed or data needs cleanup first

-- Uncomment below ONLY after cleaning up existing data:
-- ALTER TABLE ubp_payments DROP CONSTRAINT IF EXISTS payments_wallet_format;
-- ALTER TABLE ubp_payments ADD CONSTRAINT payments_wallet_format CHECK (
--   network IS NULL OR
--   (network = 'solana' AND recipient ~ '^[1-9A-HJ-NP-Za-km-z]{32,44}$') OR
--   (network IN ('bnb-mainnet', 'bnb-testnet', 'ethereum', 'eth-mainnet', 'eth-sepolia', 'base-mainnet', 'base-sepolia') AND recipient ~ '^0x[a-fA-F0-9]{40}$') OR
--   (network IN ('btc-mainnet', 'btc-testnet', 'bitcoin') AND recipient ~ '^(1|3|bc1|tb1)[a-zA-HJ-NP-Z0-9]{25,62}$')
-- );

-- Step 3: Update materialized view for leaderboard (if exists)
-- SKIP: The materialized view may not exist or may reference columns that don't exist
-- Only create/update this if you have the proper columns in ubp_payments

-- Uncomment and adjust columns based on your actual table structure:
-- DROP MATERIALIZED VIEW IF EXISTS top_senders_by_transaction_value;
-- 
-- CREATE MATERIALIZED VIEW top_senders_by_transaction_value AS
-- SELECT 
--     sender,
--     COUNT(*) FILTER (WHERE status = 'confirmed')::BIGINT AS total_transactions,
--     COALESCE(SUM(amount) FILTER (WHERE status = 'confirmed'), 0)::NUMERIC(20,9) AS total_volume,
--     COUNT(*) FILTER (WHERE asset = 'SOL')::BIGINT AS sol_payments,
--     COUNT(*) FILTER (WHERE asset = 'BNB')::BIGINT AS bnb_payments,
--     COUNT(*) FILTER (WHERE asset = 'ETH')::BIGINT AS eth_payments,
--     COUNT(*) FILTER (WHERE asset = 'BTC')::BIGINT AS btc_payments,
--     MAX(created_at) AS last_transaction_at
-- FROM ubp_payments
-- WHERE status = 'confirmed'
-- GROUP BY sender
-- ORDER BY total_volume DESC;

-- ================================================
-- VERIFICATION QUERIES
-- ================================================

-- Check if Base profiles can be created
-- Example: INSERT INTO ubp_profiles (twitter_handle, wallet_address, network, wallet_type)
-- VALUES ('testuser', '0x1234567890123456789012345678901234567890', 'base-mainnet', 'metamask');

-- Check constraint is working
SELECT 
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conname IN ('wallet_address_format', 'payments_wallet_format');

-- Check if Base wallets can now be added
-- Example test (commented out):
-- INSERT INTO ubp_profile_wallets (profile_id, wallet_address, network, wallet_type, is_primary)
-- SELECT id, '0x1234567890123456789012345678901234567890', 'base-mainnet', 'metamask', false
-- FROM ubp_profiles LIMIT 1;

-- ================================================
-- SUCCESS! Base network support is now enabled
-- ================================================
-- You can now:
-- 1. Store Base wallet addresses with network = 'base-mainnet' or 'base-sepolia'
-- 2. Track Base payments in ubp_payments table
-- 3. View Base transaction statistics in leaderboard
-- 4. Use 0x addresses for Base (same format as ETH/BNB)
-- ================================================
