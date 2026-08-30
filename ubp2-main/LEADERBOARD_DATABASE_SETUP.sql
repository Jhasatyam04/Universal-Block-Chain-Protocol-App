-- UBP Leaderboard Real-time Tracking Database Setup
-- Run this SQL in your Supabase SQL Editor

-- ========================================
-- 1. MATERIALIZED VIEW FOR SENDER LEADERBOARD
-- ========================================
-- This stores aggregated sender statistics for fast queries
CREATE MATERIALIZED VIEW IF NOT EXISTS sender_leaderboard AS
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

-- Create index on materialized view for fast lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_sender_leaderboard_address_asset 
ON sender_leaderboard(address, asset);

CREATE INDEX IF NOT EXISTS idx_sender_leaderboard_total 
ON sender_leaderboard(total_sent DESC);

-- ========================================
-- 2. FUNCTION TO REFRESH LEADERBOARD
-- ========================================
-- This function refreshes the materialized view
CREATE OR REPLACE FUNCTION refresh_sender_leaderboard()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY sender_leaderboard;
END;
$$;

-- ========================================
-- 3. TRIGGER TO AUTO-REFRESH ON PAYMENT CONFIRMATION
-- ========================================
-- This trigger automatically updates the leaderboard when a payment is confirmed
CREATE OR REPLACE FUNCTION trigger_refresh_leaderboard()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Only refresh if status changed to 'confirmed'
  IF NEW.status = 'confirmed' AND (OLD.status IS NULL OR OLD.status != 'confirmed') THEN
    -- Use pg_notify to trigger async refresh (prevents blocking)
    PERFORM pg_notify('leaderboard_update', json_build_object(
      'sender', NEW.sender,
      'recipient', NEW.recipient,
      'amount', NEW.amount,
      'asset', NEW.asset
    )::text);
  END IF;
  RETURN NEW;
END;
$$;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_payment_confirmed ON ubp_payments;

-- Create trigger on payment status changes
CREATE TRIGGER on_payment_confirmed
  AFTER INSERT OR UPDATE OF status
  ON ubp_payments
  FOR EACH ROW
  EXECUTE FUNCTION trigger_refresh_leaderboard();

-- ========================================
-- 4. SCHEDULED REFRESH (FALLBACK)
-- ========================================
-- Schedule automatic refresh every 5 minutes as a fallback
-- Note: This requires pg_cron extension to be enabled
-- Run: CREATE EXTENSION IF NOT EXISTS pg_cron; (as superuser)

-- To enable scheduled refresh, uncomment the following lines:
-- SELECT cron.schedule(
--   'refresh-sender-leaderboard',
--   '*/5 * * * *',
--   $$SELECT refresh_sender_leaderboard();$$
-- );

-- ========================================
-- 5. FUNCTION TO GET TOP SENDERS
-- ========================================
-- Fast query function for API endpoints

-- Drop the old function first (required when changing return type)
DROP FUNCTION IF EXISTS get_top_senders(integer, text);

CREATE OR REPLACE FUNCTION get_top_senders(
  limit_count INT DEFAULT 10,
  asset_filter TEXT DEFAULT NULL
)
RETURNS TABLE (
  address TEXT,
  total NUMERIC,
  count BIGINT,
  asset TEXT,
  twitter_handle TEXT,
  last_transaction_at TIMESTAMPTZ,
  first_transaction_at TIMESTAMPTZ,
  display_name TEXT
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    sl.address::TEXT,
    sl.total_sent,
    sl.transaction_count,
    sl.asset::TEXT,
    sl.twitter_handle::TEXT,
    sl.last_transaction_at,
    sl.first_transaction_at,
    sl.display_name::TEXT
  FROM sender_leaderboard sl
  WHERE 
    CASE 
      WHEN asset_filter IS NOT NULL THEN sl.asset = asset_filter
      ELSE TRUE
    END
  ORDER BY sl.total_sent DESC
  LIMIT limit_count;
END;
$$;

-- ========================================
-- 6. REAL-TIME STATISTICS VIEW
-- ========================================
-- View for overall platform statistics
CREATE OR REPLACE VIEW platform_statistics AS
SELECT
  COUNT(DISTINCT sender) as total_senders,
  COUNT(DISTINCT recipient) as total_recipients,
  COUNT(*) as total_transactions,
  SUM(amount) as total_volume,
  asset,
  MAX(confirmed_at) as last_transaction_at
FROM ubp_payments
WHERE status = 'confirmed'
GROUP BY asset;

-- ========================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ========================================
-- Enable RLS on payments table if not already enabled
ALTER TABLE ubp_payments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public read access to confirmed payments" ON ubp_payments;
DROP POLICY IF EXISTS "Authenticated users can insert payments" ON ubp_payments;
DROP POLICY IF EXISTS "Service role can update payments" ON ubp_payments;

-- Allow public read access to confirmed payments for leaderboard
CREATE POLICY "Public read access to confirmed payments"
ON ubp_payments
FOR SELECT
USING (status = 'confirmed');

-- Only authenticated users can insert/update payments
CREATE POLICY "Authenticated users can insert payments"
ON ubp_payments
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Service role can update payments"
ON ubp_payments
FOR UPDATE
TO authenticated
USING (true);

-- ========================================
-- 8. GRANT PERMISSIONS
-- ========================================
-- Grant necessary permissions
GRANT SELECT ON sender_leaderboard TO anon, authenticated;
GRANT SELECT ON platform_statistics TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_top_senders TO anon, authenticated;

-- ========================================
-- 9. INITIAL REFRESH
-- ========================================
-- Populate the materialized view with existing data
SELECT refresh_sender_leaderboard();

-- ========================================
-- 10. VERIFICATION QUERIES
-- ========================================
-- Run these to verify the setup:

-- Check if materialized view has data
-- SELECT COUNT(*) FROM sender_leaderboard;

-- Test the function
-- SELECT * FROM get_top_senders(10);

-- Check platform statistics
-- SELECT * FROM platform_statistics;

-- ========================================
-- MAINTENANCE NOTES
-- ========================================
/*
To manually refresh the leaderboard:
  SELECT refresh_sender_leaderboard();

To check when leaderboard was last refreshed:
  SELECT schemaname, matviewname, last_refresh
  FROM pg_matviews
  WHERE matviewname = 'sender_leaderboard';

To drop and recreate if needed:
  DROP MATERIALIZED VIEW IF EXISTS sender_leaderboard CASCADE;
  -- Then re-run the CREATE MATERIALIZED VIEW statement above
*/
