

import { NextRequest, NextResponse } from 'next/server';
import { getProfile, getPrimaryWallet } from '@/lib/multiWalletDatabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const handle = searchParams.get('handle');
    const network = searchParams.get('network'); 

    if (!handle) {
      return NextResponse.json(
        { error: 'handle parameter is required' },
        { status: 400 }
      );
    }

    const cleanHandle = handle.toLowerCase().replace('@', '');

    
    if (network) {
      const normalizedNetwork = network === 'mainnet' || network === 'devnet' 
        ? 'solana' 
        : network === 'bnb' 
          ? 'bnb-mainnet'
          : network === 'eth' || network === 'ethereum'
            ? 'eth-mainnet'
            : network === 'base'
              ? 'base-mainnet'
              : network;

      const wallet = await getPrimaryWallet(cleanHandle, normalizedNetwork as any);

      if (!wallet) {
        return NextResponse.json(
          { error: `Profile @${cleanHandle} has no ${network} wallet connected` },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        profile: {
          twitter_handle: cleanHandle,
          wallet_address: wallet.wallet_address,
          network: wallet.network,
        },
        wallet,
      });
    }

    
    const profile = await getProfile(cleanHandle);

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      profile,
      wallets: profile.wallets, 
    });
  } catch (error: any) {
    console.error('Error in get profile API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}
