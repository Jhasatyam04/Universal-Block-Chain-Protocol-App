// Express Backend Server for Twitter OAuth and Profile Registry
// Run: node backend-server.js

import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = 3001;

// Configuration
const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID || 'YOUR_CLIENT_ID';
const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET || 'YOUR_CLIENT_SECRET';
const REDIRECT_URI = 'http://localhost:3000/callback';

app.use(cors());
app.use(express.json());

// In-memory profile storage (use database in production)
const profiles = new Map();

// Twitter OAuth endpoints
app.get('/auth/twitter', (req, res) => {
  const state = Math.random().toString(36).substring(7);
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: TWITTER_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'tweet.read users.read',
    state: state,
    code_challenge: 'challenge',
    code_challenge_method: 'plain'
  });
  
  res.json({
    url: `https://twitter.com/i/oauth2/authorize?${params.toString()}`,
    state: state
  });
});

app.post('/auth/twitter/callback', async (req, res) => {
  const { code } = req.body;
  
  try {
    // Exchange code for access token
    const tokenParams = new URLSearchParams({
      code: code,
      grant_type: 'authorization_code',
      client_id: TWITTER_CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      code_verifier: 'challenge'
    });

    const tokenResponse = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${TWITTER_CLIENT_ID}:${TWITTER_CLIENT_SECRET}`).toString('base64')}`
      },
      body: tokenParams
    });

    const tokenData = await tokenResponse.json();

    // Get user info
    const userResponse = await fetch('https://api.twitter.com/2/users/me?user.fields=username,name,profile_image_url', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });

    const userData = await userResponse.json();

    res.json({
      success: true,
      user: userData.data
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Profile registry endpoints
app.post('/profile/register', (req, res) => {
  const { handle, address, network } = req.body;
  
  if (!handle || !address) {
    return res.status(400).json({ error: 'Handle and address required' });
  }
  
  profiles.set(handle.toLowerCase(), {
    address,
    network,
    claimedAt: new Date().toISOString()
  });
  
  res.json({ success: true });
});

app.get('/profile/:handle', (req, res) => {
  const handle = req.params.handle.toLowerCase();
  const profile = profiles.get(handle);
  
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  
  res.json({ success: true, profile });
});

app.get('/profiles', (req, res) => {
  const allProfiles = Array.from(profiles.entries()).map(([handle, data]) => ({
    handle,
    ...data
  }));
  
  res.json({ success: true, profiles: allProfiles });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log('\nEndpoints:');
  console.log('  GET  /auth/twitter - Start Twitter OAuth flow');
  console.log('  POST /auth/twitter/callback - Handle OAuth callback');
  console.log('  POST /profile/register - Register UBP profile');
  console.log('  GET  /profile/:handle - Get profile by handle');
  console.log('  GET  /profiles - Get all profiles');
});
