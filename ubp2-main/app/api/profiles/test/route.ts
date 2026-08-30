

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({
        success: false,
        error: 'Missing environment variables',
        details: {
          hasUrl: !!supabaseUrl,
          hasKey: !!supabaseServiceKey,
        }
      }, { status: 500 });
    }

    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    
    const { data: profiles, error: countError } = await supabase
      .from('ubp_profiles')
      .select('*', { count: 'exact', head: false })
      .limit(5);

    if (countError) {
      return NextResponse.json({
        success: false,
        error: 'Failed to query ubp_profiles table',
        details: {
          message: countError.message,
          code: countError.code,
          details: countError.details,
          hint: countError.hint,
        },
        suggestion: countError.code === '42P01' 
          ? 'Table ubp_profiles does not exist. Run the SQL from DATABASE_SETUP_COMPLETE.md in Supabase SQL Editor.'
          : 'Check Supabase credentials and table permissions.'
      }, { status: 500 });
    }

    
    const testHandle = 'test_' + Date.now();
    const { data: testProfile, error: insertError } = await supabase
      .from('ubp_profiles')
      .insert({
        twitter_handle: testHandle,
        wallet_address: 'TestWalletAddress123456789012345678901234',
        network: 'mainnet',
      })
      .select()
      .single();

    
    if (testProfile) {
      await supabase
        .from('ubp_profiles')
        .delete()
        .eq('id', testProfile.id);
    }

    return NextResponse.json({
      success: true,
      message: 'Supabase connection successful!',
      tableExists: true,
      canInsert: !insertError,
      profileCount: profiles?.length || 0,
      sampleProfiles: profiles?.slice(0, 3) || [],
      testResult: insertError ? {
        error: insertError.message,
        code: insertError.code,
      } : 'Insert test passed',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Unexpected error',
      details: error.message,
    }, { status: 500 });
  }
}
