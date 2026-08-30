# Supabase Setup for UBP Shortener

## Environment Variables

Create a `.env.local` file in the root of your project with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### How to get these values:

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **Settings** → **API**
3. Copy the **Project URL** → use as `NEXT_PUBLIC_SUPABASE_URL`
4. Copy the **service_role** key (under "Project API keys") → use as `SUPABASE_SERVICE_ROLE_KEY`

⚠️ **Important**: The service role key has admin privileges. Never expose it to the client or commit it to version control.

## Database Table Setup

Run the following SQL in your Supabase SQL Editor to create ALL required tables:

```sql
-- Table 1: UBP Short Links (for URL shortener)
CREATE TABLE IF NOT EXISTS ubp_short_links (
  id TEXT PRIMARY KEY,
  full_ubp TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  clicks INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_ubp_short_links_created_at ON ubp_short_links(created_at DESC);

-- Table 2: UBP Payments (for payment tracking)
CREATE TABLE IF NOT EXISTS ubp_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL,
  amount DECIMAL(20, 9) NOT NULL,
  asset TEXT NOT NULL DEFAULT 'SOL',
  memo TEXT,
  transaction_signature TEXT UNIQUE,
  blockhash TEXT,
  slot BIGINT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  ubp_string TEXT,
  user_agent TEXT,
  ip_address TEXT
);

CREATE INDEX IF NOT EXISTS idx_payments_sender ON ubp_payments(sender);
CREATE INDEX IF NOT EXISTS idx_payments_recipient ON ubp_payments(recipient);
CREATE INDEX IF NOT EXISTS idx_payments_status ON ubp_payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON ubp_payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_tx_signature ON ubp_payments(transaction_signature);

-- Table 3: UBP Profiles (Twitter handle → Wallet mappings)
CREATE TABLE IF NOT EXISTS ubp_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twitter_handle TEXT UNIQUE NOT NULL,
  twitter_user_id TEXT,
  wallet_address TEXT NOT NULL,
  network TEXT NOT NULL DEFAULT 'mainnet',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_profiles_twitter_handle ON ubp_profiles(twitter_handle);
CREATE INDEX IF NOT EXISTS idx_profiles_wallet_address ON ubp_profiles(wallet_address);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON ubp_profiles(created_at DESC);

-- Payment stats function
CREATE OR REPLACE FUNCTION get_payment_stats()
RETURNS TABLE (
  total_payments BIGINT,
  total_volume DECIMAL,
  successful_payments BIGINT,
  failed_payments BIGINT,
  pending_payments BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_payments,
    COALESCE(SUM(amount), 0)::DECIMAL AS total_volume,
    COUNT(*) FILTER (WHERE status = 'confirmed')::BIGINT AS successful_payments,
    COUNT(*) FILTER (WHERE status = 'failed')::BIGINT AS failed_payments,
    COUNT(*) FILTER (WHERE status = 'pending')::BIGINT AS pending_payments
  FROM ubp_payments;
END;
$$ LANGUAGE plpgsql;

-- Profile stats function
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

-- Trigger function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for ubp_profiles
CREATE TRIGGER update_ubp_profiles_updated_at
  BEFORE UPDATE ON ubp_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## Running the Application

1. Install dependencies:
   ```bash
   npm install
   ```

2. Make sure your `.env.local` file is set up with the Supabase credentials.

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Leaderboard

The UBP Leaderboard displays top recipients and senders based on payment volume from confirmed transactions in the database.

### Features

- **Top Recipients**: Shows users who have received the most crypto (by total volume)
- **Top Senders**: Shows users who have sent the most crypto (by total volume)
- **Twitter Handle Display**: Automatically shows Twitter handles when wallets are linked to profiles
- **Transaction Count**: Displays the number of transactions for each user
- **Real-time Updates**: Auto-refreshes every 60 seconds
- **Network Support**: Works with all supported networks (Solana, BNB Chain, etc.)

### How the Leaderboard Works

1. **Data Source**: The leaderboard aggregates data from the `ubp_payments` table in Supabase
2. **Filtering**: Only includes payments with `status = 'confirmed'` (successful transactions)
3. **Aggregation**: 
   - Groups payments by wallet address (sender or recipient)
   - Sums up the `amount` field for each address
   - Counts the number of transactions
4. **Profile Linking**: 
   - Attempts to match wallet addresses with Twitter handles from `ubp_profiles` or `ubp_profile_wallets`
   - Falls back to showing wallet address if no profile is linked
5. **Ranking**: Sorted by total volume (highest to lowest)

### API Endpoint

The leaderboard is powered by `/api/leaderboard`:

```typescript
// Get top recipients
GET /api/leaderboard?type=recipients&limit=10

// Get top senders
GET /api/leaderboard?type=senders&limit=10

// Filter by network (optional)
GET /api/leaderboard?type=recipients&limit=10&network=solana
```

**Response Format:**
```json
{
  "success": true,
  "type": "recipients",
  "leaderboard": [
    {
      "address": "ABC123...",
      "total": 100.5,
      "count": 15,
      "asset": "SOL",
      "twitter_handle": "username" // or null if not linked
    }
  ]
}
```

### Display

The leaderboard component appears on the main page (`app/page.tsx`) after the Transaction Statistics section. It includes:

- **Tabs**: Switch between "Top Recipients" and "Top Senders"
- **Ranking**: Shows 🥇🥈🥉 for top 3, then #4, #5, etc.
- **Wallet Address**: Truncated format (first 6 + last 6 characters)
- **Twitter Handle**: Displayed as `@username` when available
- **Volume**: Formatted with appropriate decimals (2-4 decimal places)
- **Transaction Count**: Shows number of transactions per user

### Requirements

For the leaderboard to display data:

1. **Confirmed Payments**: Must have payments with `status = 'confirmed'` in `ubp_payments` table
2. **Database Connection**: Supabase environment variables must be configured
3. **Payment Records**: Payments are created when users send crypto through the UBP payment flow

### Example Query

The leaderboard uses this logic (simplified):

```sql
-- Top recipients example
SELECT 
  recipient as address,
  SUM(amount) as total,
  COUNT(*) as count,
  asset
FROM ubp_payments
WHERE status = 'confirmed'
GROUP BY recipient, asset
ORDER BY total DESC
LIMIT 10;
```

### Notes

- Only **confirmed** payments are counted (pending/failed are excluded)
- Volume is calculated from the `amount` field stored in the database
- The leaderboard does NOT pull directly from blockchain - it uses stored payment records
- If no payments exist or all are pending/failed, the leaderboard will show "No recipients/senders yet"

## How It Works

### Shortening Flow:
1. User enters a full UBP string (e.g., `ubp:sol/address/ABC123...`)
2. Frontend validates it starts with `ubp:` and is valid
3. Frontend calls `/api/shorten` with the UBP
4. Server validates the UBP using existing parser
5. Server generates a unique 6-character code
6. Server stores it in Supabase
7. Server returns: `{ code, shortUrl, ubps }`

### Expanding Flow:
1. User enters a short code, URL, or `ubps:code`
2. Frontend extracts the code
3. Frontend calls `/api/expand?code=...`
4. Server looks up the code in Supabase
5. Server returns the full UBP

### Redirect Flow:
1. User visits `/s/<code>` directly
2. Server component looks up the code in Supabase
3. Server parses the stored UBP
4. Server resolves it to an explorer URL using existing resolver
5. Server redirects (307) to the explorer URL
6. Server increments the click counter

## Security Notes

- The `SUPABASE_SERVICE_ROLE_KEY` is only used in server-side code (API routes and server components)
- Never expose the service role key to the client
- The service role key bypasses Row Level Security (RLS)
- If you want to add RLS later, you'll need to create policies and use the anon key for client-side operations

