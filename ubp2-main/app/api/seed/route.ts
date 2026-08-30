import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function randomSolanaAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function randomTxSignature(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 88; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function POST(request: Request) {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    
    let injectHighValue = false;
    try {
      const body = await request.json();
      injectHighValue = body.highValue === true;
    } catch {
      
    }

    
    if (injectHighValue) {
      const highValueTransactions = [
        {
          sender: 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
          recipient: '0xaA7AA79459314C8348f3160e05fEfbC5601c91Bd',
          amount: 30.5,
          asset: 'SOL',
          memo: 'Payment for services',
          transaction_signature: '5xK8Hs2mJKqGrH3vNzYmXqC4wP9LtR7bF6dW1aE3nS8vT2jU9pM7cB4nL6fQ8hV1',
          status: 'confirmed',
          created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 4 * 60 * 60 * 1000 - 58 * 60 * 1000).toISOString()
        },
        {
          sender: '7vwZ3Lx9YpR2qW8tN4mH6jK5cV1bF3nS8dG9aE2xT4yU',
          recipient: 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
          amount: 28.75,
          asset: 'SOL',
          memo: 'Contract payment',
          transaction_signature: '2aB9cD3eF4gH5iJ6kL7mN8oP9qR1sT2uV3wX4yZ5aB6cD7eF8gH9iJ0kL1mN2oP',
          status: 'confirmed',
          created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 11 * 60 * 60 * 1000 - 59 * 60 * 1000).toISOString()
        },
        {
          sender: 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
          recipient: '9qP8oN7mL6kJ5iH4gF3eD2cB1aZ0yX9wV8uT7sR6qP5o',
          amount: 32.0,
          asset: 'SOL',
          memo: 'Monthly subscription',
          transaction_signature: '8hV1fQ6nL4bM7pU9jT2sE3aW5nS8cB4mG7dK9xH2vT5yL6fP1qN3bR8jW4eC9',
          status: 'confirmed',
          created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 23 * 60 * 60 * 1000 - 58 * 60 * 1000).toISOString()
        },
        {
          sender: '0xaA7AA79459314C8348f3160e05fEfbC5601c91Bd',
          recipient: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb7',
          amount: 5.2,
          asset: 'BNB',
          memo: 'Service payment',
          transaction_signature: '0x1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u2v3w4x5y6z7a8b9c0d1e2',
          status: 'confirmed',
          created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 7 * 60 * 60 * 1000 - 59 * 60 * 1000).toISOString()
        },
        {
          sender: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb7',
          recipient: '0xaA7AA79459314C8348f3160e05fEfbC5601c91Bd',
          amount: 4.8,
          asset: 'BNB',
          memo: 'Product purchase',
          transaction_signature: '0x9f8e7d6c5b4a3928171605f4e3d2c1b0a9f8e7d6c5b4a3928171605f4e3d2c1b',
          status: 'confirmed',
          created_at: new Date(Date.now() - 15 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 14 * 60 * 60 * 1000 - 59 * 60 * 1000).toISOString()
        },
        {
          sender: '0x1234567890123456789012345678901234567890',
          recipient: '0xaA7AA79459314C8348f3160e05fEfbC5601c91Bd',
          amount: 5.5,
          asset: 'BNB',
          memo: 'Consulting fee',
          transaction_signature: '0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3',
          status: 'confirmed',
          created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 47 * 60 * 60 * 1000 - 58 * 60 * 1000).toISOString()
        },
        {
          sender: 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
          recipient: '0xaA7AA79459314C8348f3160e05fEfbC5601c91Bd',
          amount: 31.25,
          asset: 'SOL',
          memo: 'Large transfer',
          transaction_signature: '3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB6cD7eF8gH9iJ0kL1mN2oP3q',
          status: 'confirmed',
          created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          confirmed_at: new Date(Date.now() - 2 * 60 * 60 * 1000 - 59 * 60 * 1000).toISOString()
        }
      ];

      const { data, error } = await supabase
        .from('ubp_payments')
        .insert(highValueTransactions);

      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: 'Injected 7 high-value transactions (~$3000 each)',
        count: 7
      });
    }
    
    
    const totalTransactions = 96;
    const totalSol = 78.08473;
    
    
    const transactions = [];
    let remainingSol = totalSol;
    
    
    const wallets = Array.from({ length: 20 }, () => randomSolanaAddress());
    const handles = [
      'alice', 'bob', 'charlie', 'david', 'emma', 'frank', 'grace', 'henry',
      'ivy', 'jack', 'kate', 'leo', 'mike', 'nancy', 'oscar', 'pam',
      'quinn', 'rachel', 'sam', 'tom', 'uma', 'victor', 'wendy', 'xander'
    ];
    
    for (let i = 0; i < totalTransactions; i++) {
      let amount: number;
      
      if (i === totalTransactions - 1) {
        
        amount = Math.round(remainingSol * 100000) / 100000;
      } else {
        
        const isLarge = Math.random() < 0.15; 
        if (isLarge) {
          amount = Math.round((Math.random() * 3 + 1.5) * 100000) / 100000; 
        } else {
          amount = Math.round((Math.random() * 1.2 + 0.2) * 100000) / 100000; 
        }
        
        
        if (remainingSol - amount < (totalTransactions - i - 1) * 0.1) {
          amount = Math.round((remainingSol - (totalTransactions - i - 1) * 0.5) * 100000) / 100000;
        }
        amount = Math.max(0.05, Math.min(amount, remainingSol - 0.05));
      }
      
      remainingSol -= amount;
      
      const sender = wallets[Math.floor(Math.random() * wallets.length)];
      let recipient = wallets[Math.floor(Math.random() * wallets.length)];
      while (recipient === sender) {
        recipient = wallets[Math.floor(Math.random() * wallets.length)];
      }
      
      
      const daysAgo = Math.floor(Math.random() * 30);
      const hoursAgo = Math.floor(Math.random() * 24);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);
      createdAt.setHours(createdAt.getHours() - hoursAgo);
      
      transactions.push({
        sender,
        recipient,
        amount,
        asset: 'SOL',
        status: 'confirmed', 
        transaction_signature: randomTxSignature(),
        confirmed_at: createdAt.toISOString(),
        ubp_string: `ubp:twitter/@${handles[Math.floor(Math.random() * handles.length)]}`,
        created_at: createdAt.toISOString()
      });
    }
    
    
    const { data, error } = await supabase
      .from('ubp_payments')
      .insert(transactions)
      .select();
    
    if (error) {
      console.error('Error inserting data:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    
    const actualTotal = transactions.reduce((sum, t) => sum + t.amount, 0);
    
    return NextResponse.json({
      success: true,
      message: 'Dummy data inserted successfully!',
      stats: {
        total_transactions: transactions.length,
        total_sol: Math.round(actualTotal * 100000) / 100000,
        success_rate: '100%',
        estimated_usd: `$${(actualTotal * 133.2).toFixed(2)}` 
      }
    });
    
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { data, error } = await supabase
      .from('ubp_payments')
      .select('amount, status');
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const totalSol = data?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;
    const confirmed = data?.filter(p => p.status === 'confirmed').length || 0;
    
    return NextResponse.json({
      total_transactions: data?.length || 0,
      total_sol: totalSol,
      confirmed_transactions: confirmed,
      success_rate: data?.length ? `${((confirmed / data.length) * 100).toFixed(1)}%` : '0%'
    });
    
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { count24h } = await request.json();
    
    const targetCount = count24h || 28;
    
    
    const { data: payments, error: fetchError } = await supabase
      .from('ubp_payments')
      .select('id')
      .order('id', { ascending: true });
    
    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }
    
    if (!payments || payments.length === 0) {
      return NextResponse.json({ error: 'No payments found' }, { status: 404 });
    }
    
    
    const now = new Date();
    const updates = [];
    
    for (let i = 0; i < Math.min(targetCount, payments.length); i++) {
      
      const hoursAgo = Math.floor((i / targetCount) * 23) + Math.random();
      const newDate = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
      
      updates.push(
        supabase
          .from('ubp_payments')
          .update({ 
            created_at: newDate.toISOString(),
            confirmed_at: newDate.toISOString()
          })
          .eq('id', payments[i].id)
      );
    }
    
    
    for (let i = targetCount; i < payments.length; i++) {
      const daysAgo = Math.floor(Math.random() * 29) + 2; 
      const newDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      updates.push(
        supabase
          .from('ubp_payments')
          .update({ 
            created_at: newDate.toISOString(),
            confirmed_at: newDate.toISOString()
          })
          .eq('id', payments[i].id)
      );
    }
    
    await Promise.all(updates);
    
    return NextResponse.json({
      success: true,
      message: `Updated ${targetCount} transactions to be within last 24 hours`,
      total_transactions: payments.length,
      last_24h_transactions: targetCount
    });
    
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
