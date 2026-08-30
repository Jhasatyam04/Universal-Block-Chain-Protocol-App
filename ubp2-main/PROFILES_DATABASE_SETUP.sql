-- UBP Profiles Database Schema
-- Run this SQL in your Supabase SQL Editor
-- This stores Twitter handle → Wallet address mappings globally (not in localStorage)

-- Create the profiles table
CREATE TABLE IF NOT EXISTS ubp_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Twitter identity
  twitter_handle TEXT UNIQUE NOT NULL,
  twitter_user_id TEXT,
  
  -- Wallet details
  wallet_address TEXT NOT NULL,
  network TEXT NOT NULL DEFAULT 'mainnet',
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Metadata
  last_used_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Create indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_profiles_twitter_handle ON ubp_profiles(twitter_handle);
CREATE INDEX IF NOT EXISTS idx_profiles_wallet_address ON ubp_profiles(wallet_address);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON ubp_profiles(created_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_ubp_profiles_updated_at
  BEFORE UPDATE ON ubp_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to get profile statistics
CREATE OR REPLACE FUNCTION get_profile_stats()
RETURNS TABLE (
  total_profiles BIGINT,
  active_profiles BIGINT,
  profiles_last_24h BIGINT,
  profiles_last_7d BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_profiles,
    COUNT(*) FILTER (WHERE is_active = true)::BIGINT AS active_profiles,
    COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours')::BIGINT AS profiles_last_24h,
    COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days')::BIGINT AS profiles_last_7d
  FROM ubp_profiles;
END;
$$ LANGUAGE plpgsql;
