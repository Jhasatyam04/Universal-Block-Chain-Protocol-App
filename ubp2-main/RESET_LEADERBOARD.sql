-- Reset Leaderboard Data
-- Run this SQL in Supabase SQL Editor to clear all leaderboard data

-- This will delete all confirmed payments, which will clear the leaderboard
-- WARNING: This action cannot be undone!

BEGIN;

-- Delete all payments with confirmed status
DELETE FROM ubp_payments WHERE status = 'confirmed';

-- Refresh the materialized view to reflect the cleared data
REFRESH MATERIALIZED VIEW sender_leaderboard;

COMMIT;

-- Verify the reset
SELECT 'Leaderboard reset complete!' as status;
SELECT COUNT(*) as remaining_payments FROM ubp_payments WHERE status = 'confirmed';
SELECT COUNT(*) as leaderboard_entries FROM sender_leaderboard;
