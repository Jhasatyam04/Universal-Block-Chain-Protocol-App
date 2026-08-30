

import { NextRequest, NextResponse } from 'next/server';
import { createProfile, addWalletToProfile, getProfile } from '@/lib/multiWalletDatabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { twitter_handle, twitter_user_id, wallet_address, network, wallet_type } = body;

    console.log('📝 Creating/updating profile:', { twitter_handle, wallet_address, network });

    
    if (!twitter_handle || !wallet_address) {
      console.error('❌ Missing required fields');
      return NextResponse.json(
        { error: 'twitter_handle and wallet_address are required' },
        { status: 400 }
      );
    }

    
    let normalizedNetwork = network || 'solana';
    if (normalizedNetwork === 'mainnet' || normalizedNetwork === 'devnet') {
      normalizedNetwork = 'solana';
    } else if (normalizedNetwork === 'bnb') {
      normalizedNetwork = 'bnb-mainnet';
    } else if (normalizedNetwork === 'eth' || normalizedNetwork === 'ethereum') {
      normalizedNetwork = 'eth-mainnet';
    } else if (normalizedNetwork === 'base') {
      normalizedNetwork = 'base-mainnet';
    } else if (normalizedNetwork === 'btc' || normalizedNetwork === 'bitcoin') {
      normalizedNetwork = 'btc-mainnet';
    }

    
    let guessedWalletType = wallet_type;
    if (!guessedWalletType) {
      if (normalizedNetwork === 'solana') {
        guessedWalletType = 'phantom';
      } else if (normalizedNetwork.startsWith('bnb') || normalizedNetwork === 'eth-mainnet' || normalizedNetwork === 'base-mainnet') {
        guessedWalletType = 'metamask';
      } else if (normalizedNetwork === 'btc-mainnet') {
        guessedWalletType = 'xverse'; 
      } else {
        guessedWalletType = 'other';
      }
    }

    
    const isSolanaAddress = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet_address);
    const isEvmAddress = /^0x[a-fA-F0-9]{40}$/.test(wallet_address);
    const isBtcAddress = /^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,62}$/.test(wallet_address);
    
    if (!isSolanaAddress && !isEvmAddress && !isBtcAddress) {
      console.error('❌ Invalid wallet address format:', wallet_address);
      return NextResponse.json(
        { error: 'Invalid wallet address format. Must be Solana (base58), EVM (0x...), or Bitcoin (1.., 3.., bc1..) address' },
        { status: 400 }
      );
    }

    
    if (isEvmAddress && normalizedNetwork === 'solana') {
      console.error('❌ EVM address cannot use Solana network');
      return NextResponse.json(
        { error: 'EVM address (0x...) requires BNB, Ethereum, or Base network' },
        { status: 400 }
      );
    }
    if (isSolanaAddress && (normalizedNetwork.startsWith('bnb') || normalizedNetwork === 'eth-mainnet' || normalizedNetwork === 'base-mainnet')) {
      console.error('❌ Solana address cannot use EVM network');
      return NextResponse.json(
        { error: 'Solana address cannot use BNB, Ethereum, or Base network' },
        { status: 400 }
      );
    }
    if (isBtcAddress && normalizedNetwork !== 'btc-mainnet') {
      console.error('❌ Bitcoin address requires Bitcoin network');
      return NextResponse.json(
        { error: 'Bitcoin address requires Bitcoin network' },
        { status: 400 }
      );
    }
    if (!isBtcAddress && normalizedNetwork === 'btc-mainnet') {
      console.error('❌ Bitcoin network requires Bitcoin address');
      return NextResponse.json(
        { error: 'Bitcoin network requires Bitcoin address (1.., 3.., or bc1..)' },
        { status: 400 }
      );
    }

    
    const handle = twitter_handle.toLowerCase().replace('@', '');
    const existingProfile = await getProfile(handle);

    if (existingProfile) {
      
      console.log('👤 Profile exists, adding wallet...');
      try {
        const wallet = await addWalletToProfile({
          twitterHandle: handle,
          walletAddress: wallet_address,
          network: normalizedNetwork as any,
          walletType: guessedWalletType as any,
          isPrimary: true, 
        });

        console.log('✅ Wallet added successfully:', wallet.id);

        return NextResponse.json({
          success: true,
          profile: await getProfile(handle), 
          wallet,
          action: 'wallet_added',
        });
      } catch (walletError: any) {
        if (walletError.message?.includes('already connected')) {
          return NextResponse.json(
            { error: 'This wallet is already connected to your profile' },
            { status: 409 }
          );
        }
        throw walletError;
      }
    } else {
      
      console.log('🆕 Creating new profile...');
      const profile = await createProfile(handle, twitter_user_id);
      
      const wallet = await addWalletToProfile({
        twitterHandle: handle,
        walletAddress: wallet_address,
        network: normalizedNetwork as any,
        walletType: guessedWalletType as any,
        isPrimary: true,
      });

      console.log('✅ Profile and wallet created successfully');

      return NextResponse.json({
        success: true,
        profile: await getProfile(handle),
        wallet,
        action: 'profile_created',
      });
    }
  } catch (error: any) {
    console.error('❌ Error in create profile API:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });
    
    
    if (error.message?.includes('already claimed')) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create/update profile' },
      { status: 500 }
    );
  }
}
