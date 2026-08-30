

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID;
    const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET;
    const REDIRECT_URI = process.env.TWITTER_REDIRECT_URI || 
      `${request.nextUrl.origin}/api/auth/twitter/callback`;

    if (!TWITTER_CLIENT_ID || !TWITTER_CLIENT_SECRET) {
      return NextResponse.json(
        { error: "Twitter credentials not configured" },
        { status: 500 }
      );
    }

    
    const state = Math.random().toString(36).substring(7);
    
    
    const encodedRedirectUri = encodeURIComponent(REDIRECT_URI);
    
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: TWITTER_CLIENT_ID,
      redirect_uri: REDIRECT_URI, 
      scope: 'tweet.read users.read',
      state: state,
      code_challenge: 'challenge',
      code_challenge_method: 'plain'
    });

    const authUrl = `https://twitter.com/i/oauth2/authorize?${params.toString()}`;

    
    console.log('Twitter OAuth URL generated:', {
      redirectUri: REDIRECT_URI,
      clientId: TWITTER_CLIENT_ID ? 'Set' : 'Missing'
    });

    return NextResponse.json({
      url: authUrl,
      state: state,
      redirectUri: REDIRECT_URI 
    });
  } catch (error) {
    console.error('Twitter OAuth initiation error:', error);
    return NextResponse.json(
      { error: "Failed to initiate Twitter OAuth" },
      { status: 500 }
    );
  }
}

