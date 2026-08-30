// Twitter OAuth 2.0 Integration
import { TWITTER_CONFIG } from './config.js';

class TwitterAuth {
  constructor() {
    this.authUrl = 'https://twitter.com/i/oauth2/authorize';
    this.tokenUrl = 'https://api.twitter.com/2/oauth2/token';
    this.userUrl = 'https://api.twitter.com/2/users/me';
  }

  // Generate OAuth URL for Twitter login
  getAuthorizationUrl(state) {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: TWITTER_CONFIG.clientId,
      redirect_uri: TWITTER_CONFIG.redirectUri,
      scope: TWITTER_CONFIG.scopes.join(' '),
      state: state,
      code_challenge: 'challenge', // In production, use PKCE
      code_challenge_method: 'plain'
    });
    
    return `${this.authUrl}?${params.toString()}`;
  }

  // Exchange authorization code for access token
  async getAccessToken(code) {
    const params = new URLSearchParams({
      code: code,
      grant_type: 'authorization_code',
      client_id: TWITTER_CONFIG.clientId,
      redirect_uri: TWITTER_CONFIG.redirectUri,
      code_verifier: 'challenge'
    });

    const response = await fetch(this.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${btoa(`${TWITTER_CONFIG.clientId}:${TWITTER_CONFIG.clientSecret}`)}`
      },
      body: params
    });

    return await response.json();
  }

  // Get Twitter user information
  async getUserInfo(accessToken) {
    const response = await fetch(`${this.userUrl}?user.fields=username,name,profile_image_url`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    return await response.json();
  }

  // Start Twitter authentication flow
  initAuth() {
    const state = Math.random().toString(36).substring(7);
    localStorage.setItem('twitter_oauth_state', state);
    window.location.href = this.getAuthorizationUrl(state);
  }

  // Handle OAuth callback
  async handleCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const savedState = localStorage.getItem('twitter_oauth_state');

    if (state !== savedState) {
      throw new Error('Invalid state parameter');
    }

    const tokenData = await this.getAccessToken(code);
    const userData = await this.getUserInfo(tokenData.access_token);

    localStorage.removeItem('twitter_oauth_state');
    return {
      accessToken: tokenData.access_token,
      user: userData.data
    };
  }
}

export default new TwitterAuth();
