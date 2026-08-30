-- Quick fix: Refresh the leaderboard materialized view to include new columns
-- Run this in Supabase SQL Editor to update the view with first_transaction_at and display_name

-- Drop the old view
DROP MATERIALIZED VIEW IF EXISTS sender_leaderboard CASCADE;

-- Recreate with all new columns
CREATE MATERIALIZED VIEW sender_leaderboard AS
SELECT 
  p.sender as address,
  COUNT(*) as transaction_count,
  SUM(p.amount) as total_sent,
  p.asset,
  MAX(p.confirmed_at) as last_transaction_at,
  MIN(p.confirmed_at) as first_transaction_at,
  prof.twitter_handle as twitter_handle,
  -- Username display: first 3 chars + stars
  CONCAT(LEFT(p.sender, 3), '***') as display_name
FROM ubp_payments p
LEFT JOIN ubp_profile_wallets pw ON pw.wallet_address = p.sender
LEFT JOIN ubp_profiles prof ON prof.id = pw.profile_id
WHERE p.status = 'confirmed'
GROUP BY p.sender, p.asset, prof.twitter_handle
ORDER BY total_sent DESC;

-- Recreate indexes
CREATE UNIQUE INDEX idx_sender_leaderboard_address_asset 
ON sender_leaderboard(address, asset);

CREATE INDEX idx_sender_leaderboard_total 
ON sender_leaderboard(total_sent DESC);

-- Drop the old function first (required when changing return type)
DROP FUNCTION IF EXISTS get_top_senders(integer, text);

-- Also update the function to return new columns
CREATE OR REPLACE FUNCTION get_top_senders(
  limit_count INTEGER DEFAULT 10,
  asset_filter TEXT DEFAULT NULL
)
RETURNS TABLE (
  address TEXT,
  total NUMERIC,
  count BIGINT,
  asset TEXT,
  twitter_handle TEXT,
  first_transaction_at TIMESTAMPTZ,
  last_transaction_at TIMESTAMPTZ,
  display_name TEXT
) 
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT 
    sl.address,
    sl.total_sent as total,
    sl.transaction_count as count,
    sl.asset,
    sl.twitter_handle,
    sl.first_transaction_at,
    sl.last_transaction_at,
    sl.display_name
  FROM sender_leaderboard sl
  WHERE (asset_filter IS NULL OR sl.asset = asset_filter)
  ORDER BY sl.total_sent DESC
  LIMIT limit_count;
$$;

SELECT 'Leaderboard view and function updated successfully!' as status;
