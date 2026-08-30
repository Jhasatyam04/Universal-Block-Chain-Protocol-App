-- ============================================================================
-- Multi-Wallet Database Design
-- ============================================================================
-- This design allows users to:
-- 1. Claim ONE Twitter handle (ubp profile)
-- 2. Connect MULTIPLE wallets (Solana, BNB, etc.) to that profile
-- 3. Choose which wallet to use when sending/receiving payments
-- ============================================================================

-- Drop existing tables if they exist (careful in production!)
-- DROP TABLE IF EXISTS ubp_profile_wallets CASCADE;
-- DROP TABLE IF EXISTS ubp_profiles CASCADE;

-- ============================================================================
-- Table 1: UBP Profiles (Twitter handles)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ubp_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twitter_handle TEXT UNIQUE NOT NULL,
  twitter_id TEXT, -- Optional: Twitter user ID for verification
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Add index for fast lookups
  CONSTRAINT twitter_handle_format CHECK (twitter_handle ~ '^[a-zA-Z0-9_]{1,15}$')
);

-- Index for fast Twitter handle lookups
CREATE INDEX IF NOT EXISTS idx_profiles_twitter_handle ON ubp_profiles(twitter_handle);

-- ============================================================================
-- Table 2: Profile Wallets (Multiple wallets per profile)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ubp_profile_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES ubp_profiles(id) ON DELETE CASCADE,
  wallet_address TEXT NOT NULL,
  network TEXT NOT NULL, -- 'solana', 'bnb-mainnet', 'bnb-testnet', 'ethereum', etc.
  wallet_type TEXT NOT NULL, -- 'phantom', 'metamask', 'trust', etc.
  is_primary BOOLEAN DEFAULT FALSE, -- User's default wallet for receiving
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure one wallet address per network per profile
  CONSTRAINT unique_wallet_per_network UNIQUE (profile_id, wallet_address, network),
  
  -- Ensure wallet address format based on network
  CONSTRAINT wallet_address_format CHECK (
    (network IN ('solana') AND length(wallet_address) BETWEEN 32 AND 44) OR
    (network IN ('bnb-mainnet', 'bnb-testnet', 'ethereum') AND wallet_address ~ '^0x[a-fA-F0-9]{40}$')
  )
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_wallets_profile_id ON ubp_profile_wallets(profile_id);
CREATE INDEX IF NOT EXISTS idx_wallets_address ON ubp_profile_wallets(wallet_address);
CREATE INDEX IF NOT EXISTS idx_wallets_network ON ubp_profile_wallets(network);

-- Ensure only one primary wallet per profile per network
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_primary_per_network 
ON ubp_profile_wallets(profile_id, network) 
WHERE is_primary = TRUE;

-- ============================================================================
-- Table 3: Payments (Updated to reference profile wallets)
-- ============================================================================
-- Update existing ubp_payments table or create new one
CREATE TABLE IF NOT EXISTS ubp_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Sender info
  sender_wallet_id UUID REFERENCES ubp_profile_wallets(id),
  sender_address TEXT NOT NULL,
  
  -- Recipient info
  recipient_wallet_id UUID REFERENCES ubp_profile_wallets(id),
  recipient_address TEXT NOT NULL,
  
  -- Payment details
  amount NUMERIC NOT NULL,
  asset TEXT NOT NULL, -- 'SOL', 'BNB', etc.
  network TEXT NOT NULL, -- 'solana', 'bnb-mainnet', etc.
  
  -- Transaction details
  transaction_signature TEXT,
  blockhash TEXT,
  slot BIGINT,
  status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'failed'
  error_message TEXT,
  
  -- Metadata
  memo TEXT,
  ubp_string TEXT, -- The UBP format used
  user_agent TEXT,
  ip_address TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  
  CONSTRAINT valid_status CHECK (status IN ('pending', 'confirmed', 'failed'))
);

-- Indexes for payments
CREATE INDEX IF NOT EXISTS idx_payments_sender_wallet ON ubp_payments(sender_wallet_id);
CREATE INDEX IF NOT EXISTS idx_payments_recipient_wallet ON ubp_payments(recipient_wallet_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON ubp_payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_network ON ubp_payments(network);
CREATE INDEX IF NOT EXISTS idx_payments_tx_sig ON ubp_payments(transaction_signature);

-- ============================================================================
-- Functions
-- ============================================================================

-- Function to get all wallets for a Twitter handle
CREATE OR REPLACE FUNCTION get_profile_wallets(handle TEXT)
RETURNS TABLE (
  wallet_id UUID,
  wallet_address TEXT,
  network TEXT,
  wallet_type TEXT,
  is_primary BOOLEAN,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    w.id,
    w.wallet_address,
    w.network,
    w.wallet_type,
    w.is_primary,
    w.created_at
  FROM ubp_profiles p
  JOIN ubp_profile_wallets w ON p.id = w.profile_id
  WHERE p.twitter_handle = handle
  ORDER BY w.is_primary DESC, w.created_at ASC;
END;
$$ LANGUAGE plpgsql;

-- Function to get primary wallet for a network
CREATE OR REPLACE FUNCTION get_primary_wallet(handle TEXT, net TEXT)
RETURNS TABLE (
  wallet_address TEXT,
  network TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    w.wallet_address,
    w.network
  FROM ubp_profiles p
  JOIN ubp_profile_wallets w ON p.id = w.profile_id
  WHERE p.twitter_handle = handle 
    AND w.network = net
    AND w.is_primary = TRUE
  LIMIT 1;
  
  -- If no primary wallet, return first wallet for that network
  IF NOT FOUND THEN
    RETURN QUERY
    SELECT 
      w.wallet_address,
      w.network
    FROM ubp_profiles p
    JOIN ubp_profile_wallets w ON p.id = w.profile_id
    WHERE p.twitter_handle = handle 
      AND w.network = net
    ORDER BY w.created_at ASC
    LIMIT 1;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update payment statistics
CREATE OR REPLACE FUNCTION get_payment_stats()
RETURNS TABLE (
  total_payments BIGINT,
  total_volume NUMERIC,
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
    COALESCE(SUM(amount), 0)::NUMERIC AS total_volume,
    COUNT(*) FILTER (WHERE status = 'confirmed')::BIGINT AS successful_payments,
    COUNT(*) FILTER (WHERE status = 'failed')::BIGINT AS failed_payments,
    COUNT(*) FILTER (WHERE status = 'pending')::BIGINT AS pending_payments,
    COUNT(*) FILTER (WHERE network IN ('solana', 'mainnet', 'devnet'))::BIGINT AS solana_payments,
    COUNT(*) FILTER (WHERE network IN ('bnb-mainnet', 'bnb-testnet'))::BIGINT AS bnb_payments
  FROM ubp_payments;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Row Level Security (RLS) - Optional but recommended
-- ============================================================================

-- Enable RLS
ALTER TABLE ubp_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ubp_profile_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ubp_payments ENABLE ROW LEVEL SECURITY;

-- Allow public read access to profiles and wallets (for UBP resolution)
CREATE POLICY "Public read access" ON ubp_profiles FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ubp_profile_wallets FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ubp_payments FOR SELECT USING (true);

-- Allow service role to do everything (for your backend)
CREATE POLICY "Service role full access" ON ubp_profiles FOR ALL USING (true);
CREATE POLICY "Service role full access" ON ubp_profile_wallets FOR ALL USING (true);
CREATE POLICY "Service role full access" ON ubp_payments FOR ALL USING (true);

-- ============================================================================
-- Example Data
-- ============================================================================

-- Example 1: User with Solana wallet only
-- INSERT INTO ubp_profiles (twitter_handle) VALUES ('alice');
-- INSERT INTO ubp_profile_wallets (profile_id, wallet_address, network, wallet_type, is_primary)
-- SELECT id, 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK', 'solana', 'phantom', true
-- FROM ubp_profiles WHERE twitter_handle = 'alice';

-- Example 2: User with both Solana and BNB wallets
-- INSERT INTO ubp_profiles (twitter_handle) VALUES ('bob');
-- INSERT INTO ubp_profile_wallets (profile_id, wallet_address, network, wallet_type, is_primary)
-- SELECT id, 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH', 'solana', 'phantom', true
-- FROM ubp_profiles WHERE twitter_handle = 'bob';
-- INSERT INTO ubp_profile_wallets (profile_id, wallet_address, network, wallet_type, is_primary)
-- SELECT id, '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', 'bnb-mainnet', 'metamask', true
-- FROM ubp_profiles WHERE twitter_handle = 'bob';

-- ============================================================================
-- Query Examples
-- ============================================================================

-- Get all wallets for @alice
-- SELECT * FROM get_profile_wallets('alice');

-- Get primary Solana wallet for @bob
-- SELECT * FROM get_primary_wallet('bob', 'solana');

-- Get primary BNB wallet for @bob
-- SELECT * FROM get_primary_wallet('bob', 'bnb-mainnet');

-- Get payment history for a wallet
-- SELECT * FROM ubp_payments 
-- WHERE sender_address = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK' 
--    OR recipient_address = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK'
-- ORDER BY created_at DESC;
