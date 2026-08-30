#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'YOUR_SERVICE_KEY';

if (SUPABASE_URL === 'YOUR_SUPABASE_URL' || SUPABASE_SERVICE_KEY === 'YOUR_SERVICE_KEY') {
  console.error('❌ Error: Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables');
  console.log('\nOr update them directly in this file (test-leaderboard-db.js)');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function testLeaderboardDatabase() {
  console.log('🧪 Testing Leaderboard Database Setup\n');
  console.log('━'.repeat(60));

  try {
    
    console.log('\n1️⃣  Checking sender_leaderboard materialized view...');
    const { data: viewData, error: viewError } = await supabase
      .from('sender_leaderboard')
      .select('*')
      .limit(1);

    if (viewError) {
      console.log('❌ sender_leaderboard view not found or not accessible');
      console.log('Error:', viewError.message);
    } else {
      console.log('✅ sender_leaderboard materialized view exists');
      console.log(`   Data: ${viewData.length} row(s) found`);
    }

    
    console.log('\n2️⃣  Testing get_top_senders() function...');
    const { data: funcData, error: funcError } = await supabase.rpc('get_top_senders', {
      limit_count: 5,
      asset_filter: null
    });

    if (funcError) {
      console.log('❌ get_top_senders() function failed');
      console.log('Error:', funcError.message);
    } else {
      console.log('✅ get_top_senders() function works');
      console.log(`   Returned ${funcData.length} senders`);
      if (funcData.length > 0) {
        console.log('\n   Top Sender:');
        console.log(`   - Address: ${funcData[0].address}`);
        console.log(`   - Total: ${funcData[0].total} ${funcData[0].asset}`);
        console.log(`   - Transactions: ${funcData[0].count}`);
        console.log(`   - Twitter: ${funcData[0].twitter_handle || 'N/A'}`);
      }
    }

    
    console.log('\n3️⃣  Checking platform_statistics view...');
    const { data: statsData, error: statsError } = await supabase
      .from('platform_statistics')
      .select('*');

    if (statsError) {
      console.log('❌ platform_statistics view failed');
      console.log('Error:', statsError.message);
    } else {
      console.log('✅ platform_statistics view works');
      console.log(`   Assets tracked: ${statsData.length}`);
      statsData.forEach(stat => {
        console.log(`\n   ${stat.asset}:`);
        console.log(`   - Total Senders: ${stat.total_senders}`);
        console.log(`   - Total Recipients: ${stat.total_recipients}`);
        console.log(`   - Total Transactions: ${stat.total_transactions}`);
        console.log(`   - Total Volume: ${stat.total_volume}`);
      });
    }

    
    console.log('\n4️⃣  Checking confirmed payments...');
    const { count, error: countError } = await supabase
      .from('ubp_payments')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'confirmed');

    if (countError) {
      console.log('❌ Failed to count confirmed payments');
      console.log('Error:', countError.message);
    } else {
      console.log(`✅ Found ${count} confirmed payment(s) in database`);
      if (count === 0) {
        console.log('   ⚠️  No confirmed payments yet - leaderboard will be empty');
      }
    }

    
    console.log('\n5️⃣  Testing manual leaderboard refresh...');
    const { error: refreshError } = await supabase.rpc('refresh_sender_leaderboard');

    if (refreshError) {
      console.log('❌ Failed to refresh leaderboard');
      console.log('Error:', refreshError.message);
    } else {
      console.log('✅ Leaderboard refresh successful');
    }

    console.log('\n' + '━'.repeat(60));
    console.log('\n✅ LEADERBOARD DATABASE TEST COMPLETE!\n');
    
  } catch (err) {
    console.error('\n❌ Unexpected error:', err.message);
    console.error(err);
  }
}

testLeaderboardDatabase().catch(console.error);
