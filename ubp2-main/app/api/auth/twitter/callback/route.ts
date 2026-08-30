

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    
    if (error) {
      console.error('Twitter OAuth error:', error, errorDescription);
      return NextResponse.redirect(
        new URL(`/?error=twitter_oauth&message=${encodeURIComponent(errorDescription || error)}`, request.nextUrl.origin)
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL(`/?error=no_code`, request.nextUrl.origin)
      );
    }

    const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID;
    const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET;
    const REDIRECT_URI = process.env.TWITTER_REDIRECT_URI || 
      `${request.nextUrl.origin}/api/auth/twitter/callback`;

    if (!TWITTER_CLIENT_ID || !TWITTER_CLIENT_SECRET) {
      return NextResponse.redirect(
        new URL(`/?error=config`, request.nextUrl.origin)
      );
    }

    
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

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      console.error('Token exchange error:', errorData);
      return NextResponse.redirect(
        new URL(`/?error=token_exchange`, request.nextUrl.origin)
      );
    }

    const tokenData = await tokenResponse.json();

    
    const userResponse = await fetch('https://api.twitter.com/2/users/me?user.fields=username,name,profile_image_url', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });

    if (!userResponse.ok) {
      return NextResponse.redirect(
        new URL(`/?error=user_fetch`, request.nextUrl.origin)
      );
    }

    const userData = await userResponse.json();

    
    const redirectUrl = new URL('/', request.nextUrl.origin);
    redirectUrl.searchParams.set('twitter_auth', 'success');
    redirectUrl.searchParams.set('username', userData.data.username);
    redirectUrl.searchParams.set('name', userData.data.name || '');

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error('Twitter OAuth callback error:', error);
    return NextResponse.redirect(
      new URL(`/?error=callback_error`, request.nextUrl.origin)
    );
  }
}

