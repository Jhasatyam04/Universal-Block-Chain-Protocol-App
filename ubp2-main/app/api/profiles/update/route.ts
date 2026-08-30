

import { NextRequest, NextResponse } from 'next/server';
import { updateProfile } from '@/lib/profileDatabase';

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { twitter_handle, wallet_address, network, is_active } = body;

    if (!twitter_handle) {
      return NextResponse.json(
        { error: 'twitter_handle is required' },
        { status: 400 }
      );
    }

    
    if (wallet_address && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet_address)) {
      return NextResponse.json(
        { error: 'Invalid Solana wallet address format' },
        { status: 400 }
      );
    }

    const updates: any = {};
    if (wallet_address) updates.wallet_address = wallet_address;
    if (network) updates.network = network;
    if (typeof is_active === 'boolean') updates.is_active = is_active;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No updates provided' },
        { status: 400 }
      );
    }

    const profile = await updateProfile(twitter_handle, updates);

    return NextResponse.json({
      success: true,
      profile,
    });
  } catch (error: any) {
    console.error('Error in update profile API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update profile' },
      { status: 500 }
    );
  }
}
