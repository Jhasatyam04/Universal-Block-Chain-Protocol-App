

const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing environment variables");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

function generateWallet() {
  const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let result = "";
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function seedHistoricalData() {
  console.log("\n💾 Seeding 101 confirmed transactions (168.15 SOL total)...\n");

  const transactions = [];
  const totalSOL = 168.15;
  const avgPerTx = totalSOL / 101;

  let actualTotal = 0;

  
  for (let i = 0; i < 101; i++) {
    const variation = 0.5 + Math.random(); 
    const amount = avgPerTx * variation;

    actualTotal += amount;

    
    const daysAgo = Math.floor(Math.random() * 30);
    const timestamp = new Date();
    timestamp.setDate(timestamp.getDate() - daysAgo);
    const confirmedTimestamp = new Date(timestamp.getTime() + 60000); 

    transactions.push({
      sender: generateWallet(),
      recipient: generateWallet(),
      amount: parseFloat(amount.toFixed(6)),
      asset: "SOL",
      network: "solana",
      transaction_signature: `confirmed_${i}_${Date.now()}`,
      status: "confirmed", 
      created_at: timestamp.toISOString(),
      confirmed_at: confirmedTimestamp.toISOString(),
    });
  }

  console.log(`Generated ${transactions.length} transactions`);
  console.log(`Total value: ${actualTotal.toFixed(6)} SOL`);
  console.log(`Status: confirmed (WILL appear on leaderboard)`);
  console.log("");

  
  const batchSize = 20;
  for (let i = 0; i < transactions.length; i += batchSize) {
    const batch = transactions.slice(i, i + batchSize);
    const { error } = await supabase.from("ubp_payments").insert(batch);

    if (error) {
      console.error(`❌ Error inserting batch ${i / batchSize + 1}:`, error);
      return;
    }

    console.log(`✅ Inserted batch ${i / batchSize + 1}/${Math.ceil(transactions.length / batchSize)}`);
  }

  console.log("\n📊 Verifying data...\n");

  
  const { data: confirmed, error: confirmedError } = await supabase
    .from("ubp_payments")
    .select("*")
    .eq("status", "confirmed");

  if (confirmedError) {
    console.error("Error checking confirmed:", confirmedError);
    return;
  }

  console.log(`✅ Confirmed transactions: ${confirmed?.length || 0}`);

  
  console.log("🔄 Refreshing leaderboard...");
  const { error: refreshError } = await supabase.rpc("refresh_sender_leaderboard");
  
  if (refreshError) {
    console.error("Error refreshing leaderboard:", refreshError);
  } else {
    console.log("✅ Leaderboard refreshed");
  }

  
  const { data: leaderboard } = await supabase.from("sender_leaderboard").select("*");

  console.log(`✅ Leaderboard entries: ${leaderboard?.length || 0}`);

  console.log("\n✅ Confirmed transactions seeded successfully!");
  console.log("\n📝 Summary:");
  console.log(`   - ${confirmed?.length || 0} confirmed transactions (will show on leaderboard)`);
  console.log(`   - ${leaderboard?.length || 0} unique senders on leaderboard`);
  console.log(`   - Total SOL volume: ${actualTotal.toFixed(6)} SOL`);
}

seedHistoricalData();
