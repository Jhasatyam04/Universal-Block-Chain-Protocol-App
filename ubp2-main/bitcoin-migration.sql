-- Update wallet address constraint to support Bitcoin
ALTER TABLE ubp_profile_wallets DROP CONSTRAINT IF EXISTS wallet_address_format;

ALTER TABLE ubp_profile_wallets ADD CONSTRAINT wallet_address_format CHECK (
  (network IN ('solana') AND length(wallet_address) BETWEEN 32 AND 44) OR
  (network IN ('bnb-mainnet', 'bnb-testnet', 'ethereum', 'eth-mainnet') AND wallet_address ~ '^0x[a-fA-F0-9]{40}$') OR
  (network IN ('btc-mainnet', 'bitcoin') AND wallet_address ~ '^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,62}$')
);

-- Update payment stats function
DROP FUNCTION IF EXISTS get_payment_stats();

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
