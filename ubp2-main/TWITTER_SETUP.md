# Twitter OAuth Setup Guide

This guide will help you set up Twitter OAuth authentication for the UBP Profile feature.

## Twitter App Information

- **App Name**: UBProtocol
- **App ID**: 1991529804449910784
- **User ID**: 31860180

## Step 1: Add Environment Variables

Add the following environment variables to your `.env.local` file (for local development) or Vercel project settings (for production):

```env
# Twitter OAuth 2.0 Credentials
TWITTER_CLIENT_ID=QXlsSGc2MmhvRldVY2Q1aDVIZ0g6MTpjaQ
TWITTER_CLIENT_SECRET=71FdBtFFtkEHoadBBmgwcLusN15J9pugNtYHbVOR7jkW8FduD7
TWITTER_REDIRECT_URI=http://localhost:3000/api/auth/twitter/callback
TWITTER_BEARER_TOKEN=AAAAAAAAAAAAAAAAAAAAAHsCygEAAAAADo86yKZ6PK0Tg7R3XPWhP8%2BpoDA%3D8WID3vJDdTZQP8Ke0uHjPDEhB1GHPN1d5kaMRwQzqY1cggT6nm
TWITTER_APP_ID=1991529804449910784
```

**For Production (Vercel):**
- Set `TWITTER_REDIRECT_URI` to your production URL: `https://your-domain.com/api/auth/twitter/callback`

## Step 2: Configure Twitter App Callback URLs

1. Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Select your app
3. Navigate to **User authentication settings**
4. Add the following callback URLs:
   - `http://localhost:3000/api/auth/twitter/callback` (for local development)
   - `https://your-domain.com/api/auth/twitter/callback` (for production)
5. Save the changes

## Step 3: Verify OAuth 2.0 Settings

In your Twitter App settings, ensure:
- **App permissions**: Read (at minimum)
- **Type of App**: Web App, Automated App or Bot
- **Callback URI / Redirect URL**: Must match the URLs you added above
- **App info**: Website URL should be set to your domain

## Step 4: Test the Integration

1. Start your development server: `npm run dev`
2. Navigate to the UBP Profile section
3. Click "Auth with Twitter" button next to the Twitter Handle input
4. You should be redirected to Twitter for authentication
5. After authorizing, you'll be redirected back and your Twitter handle will be auto-filled

## Troubleshooting

### Error: "You weren't able to give access to the App"

This is the most common error and usually means the callback URL is not properly configured. Follow these steps:

1. **Verify Callback URL in Twitter Developer Portal:**
   - Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
   - Select your app: **UBProtocol**
   - Navigate to **User authentication settings** → **OAuth 2.0 Settings**
   - Under **Callback URI / Redirect URL**, ensure you have added:
     - For local: `http://localhost:3000/api/auth/twitter/callback`
     - For production: `https://your-domain.com/api/auth/twitter/callback`
   - **Important**: URLs must match EXACTLY (including http vs https, trailing slashes, etc.)
   - Click **Save** after adding

2. **Check OAuth 2.0 Settings:**
   - In **User authentication settings**, ensure:
     - **Type of App**: Must be "Web App, Automated App or Bot"
     - **App permissions**: At least "Read" is selected
     - **OAuth 2.0**: Should be enabled
   - **Website URL**: Should be set to your domain (e.g., `https://your-domain.com`)

3. **Verify Environment Variables:**
   - Check that `TWITTER_REDIRECT_URI` matches the callback URL you registered
   - For local: `TWITTER_REDIRECT_URI=http://localhost:3000/api/auth/twitter/callback`
   - For production: `TWITTER_REDIRECT_URI=https://your-domain.com/api/auth/twitter/callback`
   - Restart your development server after changing environment variables

4. **Check Console Logs:**
   - Open browser console (F12) and check for the redirect URI being used
   - Verify it matches exactly what's in Twitter Developer Portal

5. **Common Issues:**
   - ❌ Missing trailing slash: `http://localhost:3000/api/auth/twitter/callback/` (wrong)
   - ✅ Correct: `http://localhost:3000/api/auth/twitter/callback`
   - ❌ Using `http` in production (should be `https`)
   - ❌ Callback URL not saved in Twitter Developer Portal

### Error: "Twitter credentials not configured"
- Make sure all environment variables are set in `.env.local` (local) or Vercel (production)
- Required: `TWITTER_CLIENT_ID`, `TWITTER_CLIENT_SECRET`
- Optional: `TWITTER_REDIRECT_URI` (auto-detected if not set)
- Restart your development server after adding environment variables

### Error: "Invalid redirect_uri"
- Verify the callback URL in your Twitter App settings matches exactly
- Check that `TWITTER_REDIRECT_URI` environment variable is set correctly
- URLs are case-sensitive and must match exactly
- Ensure the URL is registered in Twitter Developer Portal

### Error: "Token exchange failed"
- Verify your `TWITTER_CLIENT_ID` and `TWITTER_CLIENT_SECRET` are correct
- Check that your Twitter App has OAuth 2.0 enabled
- Ensure the callback URL is registered in Twitter Developer Portal
- Check that the redirect_uri in the token exchange matches the one used in authorization

## Security Notes

- ⚠️ **Never commit** `.env.local` to version control
- ⚠️ **Never expose** `TWITTER_CLIENT_SECRET` or `TWITTER_BEARER_TOKEN` to the client
- These credentials are server-side only and used in API routes
- For production, use Vercel's environment variables feature

## Additional Resources

- [Twitter OAuth 2.0 Documentation](https://developer.twitter.com/en/docs/authentication/oauth-2-0)
- [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)

