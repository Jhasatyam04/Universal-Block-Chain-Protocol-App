const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim();
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

(async () => {
  console.log('🎯 TESTING LEADERBOARD (Recipients)\n');
  
  const { data: payments } = await supabase
    .from('ubp_payments')
    .select('recipient, amount, asset, network')
    .eq('status', 'confirmed');
  
  if (!payments || payments.length === 0) {
    console.log('❌ NO DATA - Leaderboard will be empty');
    return;
  }
  
  
  const recipientMap = new Map();
  payments.forEach((payment) => {
    const recipient = payment.recipient;
    const amount = Number(payment.amount);
    const existing = recipientMap.get(recipient) || { total: 0, count: 0, asset: payment.asset || 'SOL' };
    existing.total += amount;
    existing.count += 1;
    recipientMap.set(recipient, existing);
  });
  
  const leaderboard = Array.from(recipientMap.entries())
    .map(([address, data]) => ({
      address,
      total: data.total,
      count: data.count,
      asset: data.asset,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
  
  console.log('✅ TOP 10 RECIPIENTS (Real-Time Data):');
  leaderboard.forEach((entry, index) => {
    const rank = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;
    const addr = entry.address.slice(0, 8) + '...' + entry.address.slice(-6);
    console.log(`  ${rank} ${addr} - ${entry.total.toFixed(4)} ${entry.asset} (${entry.count} txs)`);
  });
  
  console.log(`\n✅ Leaderboard has ${leaderboard.length} recipients with ${payments.length} total confirmed payments`);
})();
