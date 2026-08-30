# Vercel Environment Variables

Add the following environment variables to your Vercel project settings:

## Required Environment Variables

### QuickNode RPC Endpoints

1. **NEXT_PUBLIC_QUICKNODE_SOL_URL**
   - Description: Solana mainnet RPC endpoint
   - Example: `https://small-twilight-sponge.solana-mainnet.quiknode.pro/71bdb31dd3e965467b1393cebaaebe69d481dbeb/`
   - Required for: Solana wallet connections and payment functionality

2. **NEXT_PUBLIC_QUICKNODE_ETH_URL**
   - Description: Ethereum mainnet RPC endpoint
   - Example: `https://your-ethereum-endpoint.quiknode.pro/your-token/`
   - Required for: Ethereum blockchain queries (if using Ethereum features)

3. **NEXT_PUBLIC_QUICKNODE_BTC_URL**
   - Description: Bitcoin mainnet RPC endpoint
   - Example: `https://hidden-black-bridge.btc.quiknode.pro/51c3217355767f0605de4f3876ec36276c18b4b2/`
   - Required for: Bitcoin blockchain queries (if using Bitcoin features)

4. **NEXT_PUBLIC_QUICKNODE_BSC_URL**
   - Description: Binance Smart Chain RPC endpoint
   - Example: `https://cold-powerful-owl.bsc.quiknode.pro/7172b403bfe4ba8a5329856a85dd4db01de5fb68/`
   - Required for: BSC blockchain queries (if using BSC features)

### Supabase (for UBP Shortener)

5. **NEXT_PUBLIC_SUPABASE_URL**
   - Description: Your Supabase project URL
   - Example: `https://your-project.supabase.co`
   - Required for: UBP shortener functionality
   - How to get: Supabase Dashboard → Settings → API → Project URL

6. **SUPABASE_SERVICE_ROLE_KEY**
   - Description: Supabase service role key (server-side only)
   - Example: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - Required for: UBP shortener API routes
   - How to get: Supabase Dashboard → Settings → API → service_role key
   - ⚠️ **Important**: Never expose this to the client. It's only used in server-side API routes.

## How to Add to Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add each variable:
   - **Name**: The variable name (e.g., `NEXT_PUBLIC_QUICKNODE_SOL_URL`)
   - **Value**: The actual value
   - **Environment**: Select all (Production, Preview, Development)
4. Click **Save**
5. **Redeploy** your application for changes to take effect

## Minimum Required Variables

If you're only using basic features, you need at minimum:

- `NEXT_PUBLIC_QUICKNODE_SOL_URL` (required for Solana payments)

If you're using the UBP shortener:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### Twitter OAuth (for UBP Profile)

7. **TWITTER_CLIENT_ID**
   - Description: Twitter OAuth 2.0 Client ID
   - Example: `QXlsSGc2MmhvRldVY2Q1aDVIZ0g6MTpjaQ`
   - Required for: Twitter OAuth authentication in UBP Profile
   - How to get: Twitter Developer Portal → Your App → User authentication settings → OAuth 2.0 Client ID

8. **TWITTER_CLIENT_SECRET**
   - Description: Twitter OAuth 2.0 Client Secret
   - Example: `71FdBtFFtkEHoadBBmgwcLusN15J9pugNtYHbVOR7jkW8FduD7`
   - Required for: Twitter OAuth authentication in UBP Profile
   - How to get: Twitter Developer Portal → Your App → User authentication settings → OAuth 2.0 Client Secret
   - ⚠️ **Important**: Never expose this to the client. It's only used in server-side API routes.

9. **TWITTER_REDIRECT_URI** (Optional)
   - Description: Twitter OAuth redirect URI
   - Example: `https://your-domain.com/api/auth/twitter/callback`
   - Default: Automatically set to `{your-domain}/api/auth/twitter/callback`
   - Required for: Twitter OAuth callback handling
   - Note: Must be added to your Twitter App's callback URLs in Twitter Developer Portal

10. **TWITTER_BEARER_TOKEN** (Optional)
    - Description: Twitter Bearer Token for API v2 calls
    - Example: `AAAAAAAAAAAAAAAAAAAAAHsCygEAAAAADo86yKZ6PK0Tg7R3XPWhP8%2BpoDA%3D8WID3vJDdTZQP8Ke0uHjPDEhB1GHPN1d5kaMRwQzqY1cggT6nm`
    - Required for: Direct Twitter API calls (if needed)
    - How to get: Twitter Developer Portal → Your App → Keys and tokens → Bearer Token

11. **TWITTER_APP_ID** (Optional)
    - Description: Twitter App ID for reference
    - Example: `1991529804449910784`
    - Required for: Reference only (not used in OAuth flow)
    - App Name: UBProtocol

## Notes

- Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser
- Variables without `NEXT_PUBLIC_` are server-side only
- After adding/updating environment variables, you must redeploy for changes to take effect
- You can test environment variables locally by adding them to `.env.local` file
- Twitter OAuth requires the callback URL to be registered in your Twitter App settings

