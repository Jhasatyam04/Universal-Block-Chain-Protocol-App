

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabaseServer';

async function getCryptoPrices(): Promise<{ sol: number; bnb: number }> {
  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana,binancecoin&vs_currencies=usd',
      { next: { revalidate: 60 } } 
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch prices');
    }
    
    const data = await response.json();
    return {
      sol: data.solana?.usd || 0,
      bnb: data.binancecoin?.usd || 0,
    };
  } catch (error) {
    console.error('Error fetching crypto prices:', error);
    
    return { sol: 100, bnb: 600 };
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient();

    
    const prices = await getCryptoPrices();

    
    const { data: payments, error } = await supabase
      .from('ubp_payments')
      .select('amount, asset, status, created_at');

    if (error) {
      console.error('Error fetching payments:', error);
      return NextResponse.json(
        { error: 'Failed to fetch transaction statistics' },
        { status: 500 }
      );
    }

    
    const stats = {
      total_transactions: payments?.length || 0,
      total_volume: {
        SOL: 0,
        USD: 0,
      },
      current_prices: {
        SOL: prices.sol,
      },
      successful_transactions: 0,
      failed_transactions: 0,
      pending_transactions: 0,
      recent_24h: {
        transactions: 0,
        volume_sol: 0,
        volume_usd: 0,
      },
    };

    if (payments) {
      const now = new Date();
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      payments.forEach((payment) => {
        
        if (payment.status === 'confirmed' || payment.status === 'pending') {
          stats.successful_transactions++;
        } else if (payment.status === 'failed') {
          stats.failed_transactions++;
        }

        
        if (payment.status === 'confirmed' || payment.status === 'pending') {
          const amount = Number(payment.amount) || 0;

          
          if (payment.asset === 'SOL') {
            stats.total_volume.SOL += amount;
            stats.total_volume.USD += amount * prices.sol;
          }
        }

        
        if (payment.status === 'confirmed' || payment.status === 'pending') {
          const amount = Number(payment.amount) || 0;
          const createdAt = new Date(payment.created_at);
          if (createdAt >= twentyFourHoursAgo && payment.asset === 'SOL') {
            stats.recent_24h.transactions++;
            stats.recent_24h.volume_sol += amount;
            stats.recent_24h.volume_usd += amount * prices.sol;
          }
        }
      });
    }

    
    stats.total_volume.SOL = Math.round(stats.total_volume.SOL * 1000000) / 1000000;
    stats.total_volume.USD = Math.round(stats.total_volume.USD * 100) / 100;
    stats.recent_24h.volume_sol = Math.round(stats.recent_24h.volume_sol * 1000000) / 1000000;
    stats.recent_24h.volume_usd = Math.round(stats.recent_24h.volume_usd * 100) / 100;

    return NextResponse.json({
      success: true,
      stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in transaction stats API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get transaction statistics' },
      { status: 500 }
    );
  }
}
