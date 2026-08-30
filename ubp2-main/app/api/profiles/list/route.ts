

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabaseServer';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('wallet_address');
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    
    if (!walletAddress) {
      return NextResponse.json(
        { error: 'wallet_address parameter is required' },
        { status: 400 }
      );
    }

    
    if (limit < 1 || limit > 1000) {
      return NextResponse.json(
        { error: 'limit must be between 1 and 1000' },
        { status: 400 }
      );
    }

    if (offset < 0) {
      return NextResponse.json(
        { error: 'offset must be >= 0' },
        { status: 400 }
      );
    }

    const supabase = createSupabaseServerClient();

    
    const { data: profiles, error } = await supabase
      .from('ubp_profiles')
      .select(`
        *,
        ubp_profile_wallets!inner (
          id,
          wallet_address,
          network,
          wallet_type,
          is_primary,
          created_at
        )
      `)
      .eq('ubp_profile_wallets.wallet_address', walletAddress)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw new Error(`Failed to list profiles: ${error.message}`);
    }

    
    const formattedProfiles = profiles?.map((p: any) => ({
      ...p,
      wallets: p.ubp_profile_wallets || [],
      ubp_profile_wallets: undefined,
    }));

    return NextResponse.json({
      success: true,
      profiles: formattedProfiles || [],
      count: formattedProfiles?.length || 0,
      limit,
      offset,
    });
  } catch (error: any) {
    console.error('Error in list profiles API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list profiles' },
      { status: 500 }
    );
  }
}
