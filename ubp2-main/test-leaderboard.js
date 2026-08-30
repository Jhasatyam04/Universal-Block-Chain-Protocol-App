
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    env[match[1].trim()] = match[2].trim();
  }
});

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY; 

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  console.log('Found URL:', supabaseUrl ? '✅' : '❌');
  console.log('Found Key:', supabaseKey ? '✅' : '❌');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLeaderboard() {
  console.log('🔍 Testing Leaderboard Data...\n');
  
  
  console.log('1️⃣ Checking ubp_payments table...');
  const { data: payments, error: paymentsError, count } = await supabase
    .from('ubp_payments')
    .select('*', { count: 'exact' })
    .limit(5);
  
  if (paymentsError) {
    console.error('❌ Error fetching payments:', paymentsError.message);
    return;
  }
  
  console.log(`✅ Found ${count} total payments in database`);
  if (payments && payments.length > 0) {
    console.log('Sample payments:');
    payments.forEach((p, i) => {
      console.log(`  ${i + 1}. ${p.sender} → ${p.recipient}: ${p.amount} ${p.asset} (${p.status})`);
    });
  } else {
    console.log('⚠️  No payments found in database');
  }
  
  console.log('\n2️⃣ Checking confirmed payments...');
  const { data: confirmed, error: confirmedError, count: confirmedCount } = await supabase
    .from('ubp_payments')
    .select('*', { count: 'exact' })
    .eq('status', 'confirmed')
    .limit(5);
  
  if (confirmedError) {
    console.error('❌ Error:', confirmedError.message);
    return;
  }
  
  console.log(`✅ Found ${confirmedCount} confirmed payments`);
  if (confirmed && confirmed.length > 0) {
    console.log('Sample confirmed payments:');
    confirmed.forEach((p, i) => {
      console.log(`  ${i + 1}. ${p.sender} → ${p.recipient}: ${p.amount} ${p.asset}`);
    });
  } else {
    console.log('⚠️  No confirmed payments found - leaderboard will be empty');
  }
  
  
  console.log('\n3️⃣ Testing leaderboard aggregation (Top Recipients)...');
  const { data: allConfirmed } = await supabase
    .from('ubp_payments')
    .select('recipient, amount, asset')
    .eq('status', 'confirmed');
  
  if (allConfirmed && allConfirmed.length > 0) {
    const recipientMap = new Map();
    allConfirmed.forEach(payment => {
      const existing = recipientMap.get(payment.recipient) || { total: 0, count: 0, asset: payment.asset };
      existing.total += Number(payment.amount);
      existing.count += 1;
      recipientMap.set(payment.recipient, existing);
    });
    
    const leaderboard = Array.from(recipientMap.entries())
      .map(([address, data]) => ({ address, ...data }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
    
    console.log(`✅ Top ${leaderboard.length} Recipients:`);
    leaderboard.forEach((entry, i) => {
      console.log(`  ${i + 1}. ${entry.address.slice(0, 8)}...${entry.address.slice(-6)}: ${entry.total.toFixed(4)} ${entry.asset} (${entry.count} txs)`);
    });
  } else {
    console.log('⚠️  Cannot aggregate - no confirmed payments');
  }
  
  
  console.log('\n4️⃣ Checking ubp_profiles...');
  const { data: profiles, count: profileCount } = await supabase
    .from('ubp_profiles')
    .select('*', { count: 'exact' })
    .limit(3);
  
  console.log(`✅ Found ${profileCount} profiles`);
  if (profiles && profiles.length > 0) {
    profiles.forEach(p => {
      console.log(`  @${p.twitter_handle} → ${p.wallet_address}`);
    });
  }
  
  console.log('\n✅ LEADERBOARD TEST COMPLETE!');
  console.log('\n📊 Summary:');
  console.log(`   Total Payments: ${count || 0}`);
  console.log(`   Confirmed Payments: ${confirmedCount || 0}`);
  console.log(`   Profiles: ${profileCount || 0}`);
  console.log(`   Leaderboard Status: ${confirmedCount > 0 ? '✅ HAS DATA' : '⚠️  EMPTY (need confirmed payments)'}`);
}

testLeaderboard().catch(console.error);
