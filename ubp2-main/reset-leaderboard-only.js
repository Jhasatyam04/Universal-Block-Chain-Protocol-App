

const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing environment variables");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function resetLeaderboardOnly() {
  console.log("\n🔄 Resetting leaderboard (keeping transaction statistics)...\n");

  
  
  const { data, error } = await supabase
    .from("ubp_payments")
    .update({ 
      status: "pending",
      confirmed_at: null 
    })
    .eq("status", "confirmed")
    .select();

  if (error) {
    console.error("❌ Error updating transactions:", error);
    return;
  }

  console.log(`✅ Updated ${data?.length || 0} transactions to pending status`);

  
  console.log("🔄 Refreshing leaderboard...");
  const { error: refreshError } = await supabase.rpc("refresh_sender_leaderboard");

  if (refreshError) {
    console.error("❌ Error refreshing leaderboard:", refreshError);
    return;
  }

  console.log("✅ Leaderboard refreshed");

  
  const { data: leaderboard } = await supabase.from("sender_leaderboard").select("*");
  const { data: allPayments } = await supabase.from("ubp_payments").select("status");
  
  const pending = allPayments?.filter(p => p.status === "pending").length || 0;
  const confirmed = allPayments?.filter(p => p.status === "confirmed").length || 0;

  console.log("\n📊 Results:");
  console.log(`   - Leaderboard entries: ${leaderboard?.length || 0} (should be 0)`);
  console.log(`   - Pending transactions: ${pending} (for statistics only)`);
  console.log(`   - Confirmed transactions: ${confirmed} (will show on leaderboard)`);
  console.log("\n✅ Leaderboard reset complete!");
  console.log("   Transaction data preserved for statistics");
  console.log("   New confirmed transactions will appear on leaderboard");
}

resetLeaderboardOnly();
