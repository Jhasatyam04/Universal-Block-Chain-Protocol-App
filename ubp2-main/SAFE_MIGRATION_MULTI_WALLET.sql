-- ============================================================================
-- SAFE MIGRATION: Old Single-Wallet to New Multi-Wallet System
-- ============================================================================
-- This script:
-- 1. Backs up your existing data
-- 2. Creates new multi-wallet tables
-- 3. Migrates old data to new structure
-- 4. Keeps old table as backup (renamed)
-- ============================================================================

-- Step 1: Rename old table as backup (if it exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables 
               WHERE table_name = 'ubp_profiles_old') THEN
        -- Old table already exists
        RAISE NOTICE 'Old profiles table already exists';
    ELSIF EXISTS (SELECT FROM information_schema.tables 
                  WHERE table_name = 'ubp_profiles' 
                  AND NOT EXISTS (SELECT FROM information_schema.columns 
                                  WHERE table_name = 'ubp_profiles' 
                                  AND column_name = 'twitter_id')) THEN
        -- This is the OLD schema, rename it
        ALTER TABLE ubp_profiles RENAME TO ubp_profiles_old_backup;
        RAISE NOTICE 'Backed up old ubp_profiles table';
    END IF;
END $$;

-- ============================================================================
-- Step 2: Create New Tables
-- ============================================================================

-- Table 1: UBP Profiles (Twitter handles only)
CREATE TABLE IF NOT EXISTS ubp_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twitter_handle TEXT UNIQUE NOT NULL,
  twitter_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT twitter_handle_format CHECK (twitter_handle ~ '^[a-zA-Z0-9_]{1,15}$')
);

CREATE INDEX IF NOT EXISTS idx_profiles_twitter_handle ON ubp_profiles(twitter_handle);

-- Table 2: Profile Wallets (Multiple wallets per profile)
CREATE TABLE IF NOT EXISTS ubp_profile_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES ubp_profiles(id) ON DELETE CASCADE,
  wallet_address TEXT NOT NULL,
  network TEXT NOT NULL,
  wallet_type TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT unique_wallet_per_network UNIQUE (profile_id, wallet_address, network),
  CONSTRAINT wallet_address_format CHECK (
    (network IN ('solana', 'mainnet', 'devnet') AND length(wallet_address) BETWEEN 32 AND 44) OR
    (network IN ('bnb-mainnet', 'bnb-testnet', 'ethereum') AND wallet_address ~ '^0x[a-fA-F0-9]{40}$')
  )
);

CREATE INDEX IF NOT EXISTS idx_wallets_profile_id ON ubp_profile_wallets(profile_id);
CREATE INDEX IF NOT EXISTS idx_wallets_address ON ubp_profile_wallets(wallet_address);
CREATE INDEX IF NOT EXISTS idx_wallets_network ON ubp_profile_wallets(network);

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_primary_per_network 
ON ubp_profile_wallets(profile_id, network) 
WHERE is_primary = TRUE;

-- ============================================================================
-- Step 3: Migrate Old Data to New Structure
-- ============================================================================

DO $$ 
DECLARE
    old_record RECORD;
    new_profile_id UUID;
    normalized_network TEXT;
    wallet_type_guess TEXT;
BEGIN
    -- Check if old backup table exists
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ubp_profiles_old_backup') THEN
        RAISE NOTICE 'Starting migration from old data...';
        
        -- Loop through old records
        FOR old_record IN 
            SELECT DISTINCT ON (twitter_handle, network) 
                twitter_handle, 
                wallet_address, 
                network,
                created_at
            FROM ubp_profiles_old_backup 
            ORDER BY twitter_handle, network, created_at ASC
        LOOP
            -- Normalize network name
            normalized_network := CASE 
                WHEN old_record.network IN ('mainnet', 'devnet', 'solana') THEN 'solana'
                WHEN old_record.network IN ('bnb', 'bnb-mainnet') THEN 'bnb-mainnet'
                WHEN old_record.network = 'bnb-testnet' THEN 'bnb-testnet'
                ELSE old_record.network
            END;
            
            -- Guess wallet type based on network
            wallet_type_guess := CASE 
                WHEN normalized_network = 'solana' THEN 'phantom'
                WHEN normalized_network IN ('bnb-mainnet', 'bnb-testnet') THEN 'metamask'
                ELSE 'other'
            END;
            
            -- Create or get profile
            INSERT INTO ubp_profiles (twitter_handle, created_at)
            VALUES (old_record.twitter_handle, old_record.created_at)
            ON CONFLICT (twitter_handle) DO NOTHING
            RETURNING id INTO new_profile_id;
            
            -- If profile already exists, get its ID
            IF new_profile_id IS NULL THEN
                SELECT id INTO new_profile_id 
                FROM ubp_profiles 
                WHERE twitter_handle = old_record.twitter_handle;
            END IF;
            
            -- Add wallet to profile
            INSERT INTO ubp_profile_wallets (
                profile_id, 
                wallet_address, 
                network, 
                wallet_type, 
                is_primary,
                created_at
            )
            VALUES (
                new_profile_id,
                old_record.wallet_address,
                normalized_network,
                wallet_type_guess,
                true, -- Mark migrated wallets as primary
                old_record.created_at
            )
            ON CONFLICT (profile_id, wallet_address, network) DO NOTHING;
            
            RAISE NOTICE 'Migrated: @% -> % (%)', 
                old_record.twitter_handle, 
                old_record.wallet_address, 
                normalized_network;
        END LOOP;
        
        RAISE NOTICE 'Migration completed successfully!';
    ELSE
        RAISE NOTICE 'No old data to migrate. Starting fresh.';
    END IF;
END $$;

-- ============================================================================
-- Step 4: Update Payments Table (if exists)
-- ============================================================================

-- Only add new columns if they don't exist
DO $$ 
BEGIN
    -- Add sender_wallet_id if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns 
                   WHERE table_name = 'ubp_payments' 
                   AND column_name = 'sender_wallet_id') THEN
        ALTER TABLE ubp_payments ADD COLUMN sender_wallet_id UUID REFERENCES ubp_profile_wallets(id);
    END IF;
    
    -- Add recipient_wallet_id if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns 
                   WHERE table_name = 'ubp_payments' 
                   AND column_name = 'recipient_wallet_id') THEN
        ALTER TABLE ubp_payments ADD COLUMN recipient_wallet_id UUID REFERENCES ubp_profile_wallets(id);
    END IF;
END $$;

-- ============================================================================
-- Step 5: Helper Functions
-- ============================================================================

-- Get all wallets for a Twitter handle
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

-- Get primary wallet for a network
CREATE OR REPLACE FUNCTION get_primary_wallet(handle TEXT, net TEXT)
RETURNS TABLE (
  wallet_id UUID,
  wallet_address TEXT,
  network TEXT
) AS $$
BEGIN
  -- Normalize network name
  net := CASE 
    WHEN net IN ('mainnet', 'devnet') THEN 'solana'
    WHEN net = 'bnb' THEN 'bnb-mainnet'
    ELSE net
  END;
  
  RETURN QUERY
  SELECT 
    w.id,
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
      w.id,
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

-- Payment statistics
-- Drop existing function first to avoid conflicts
DROP FUNCTION IF EXISTS get_payment_stats();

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
-- Step 6: Row Level Security
-- ============================================================================

ALTER TABLE ubp_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ubp_profile_wallets ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public read access" ON ubp_profiles;
DROP POLICY IF EXISTS "Public read access" ON ubp_profile_wallets;
DROP POLICY IF EXISTS "Service role full access" ON ubp_profiles;
DROP POLICY IF EXISTS "Service role full access" ON ubp_profile_wallets;

-- Create new policies
CREATE POLICY "Public read access" ON ubp_profiles FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ubp_profile_wallets FOR SELECT USING (true);
CREATE POLICY "Service role full access" ON ubp_profiles FOR ALL USING (true);
CREATE POLICY "Service role full access" ON ubp_profile_wallets FOR ALL USING (true);

-- ============================================================================
-- Migration Summary
-- ============================================================================

DO $$ 
DECLARE
    profile_count INTEGER;
    wallet_count INTEGER;
    old_count INTEGER := 0;
BEGIN
    SELECT COUNT(*) INTO profile_count FROM ubp_profiles;
    SELECT COUNT(*) INTO wallet_count FROM ubp_profile_wallets;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ubp_profiles_old_backup') THEN
        SELECT COUNT(*) INTO old_count FROM ubp_profiles_old_backup;
    END IF;
    
    RAISE NOTICE '============================================';
    RAISE NOTICE 'MIGRATION COMPLETE!';
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Old records: %', old_count;
    RAISE NOTICE 'New profiles: %', profile_count;
    RAISE NOTICE 'Total wallets: %', wallet_count;
    RAISE NOTICE '============================================';
    RAISE NOTICE 'Your old data is backed up as: ubp_profiles_old_backup';
    RAISE NOTICE 'You can safely delete it after verifying the migration.';
    RAISE NOTICE '============================================';
END $$;
