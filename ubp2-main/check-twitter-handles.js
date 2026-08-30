const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTwitterHandles() {
  console.log("\n🔍 Checking Twitter handles in database...\n");

  
  const { data: profiles } = await supabase
    .from("ubp_profiles")
    .select("id, twitter_handle")
    .not("twitter_handle", "is", null);

  console.log(`Found ${profiles?.length || 0} profiles with Twitter handles`);
  if (profiles && profiles.length > 0) {
    console.log("Sample profiles:", JSON.stringify(profiles.slice(0, 3), null, 2));
  }

  
  const { data: wallets } = await supabase
    .from("ubp_profile_wallets")
    .select("wallet_address, profile_id");

  console.log(`\nFound ${wallets?.length || 0} total wallet addresses`);
  if (wallets && wallets.length > 0) {
    console.log("Sample wallets:", JSON.stringify(wallets.slice(0, 3), null, 2));
  }

  
  const { data: senders } = await supabase
    .from("ubp_payments")
    .select("sender")
    .eq("status", "confirmed")
    .limit(10);

  const senderAddresses = [...new Set(senders?.map((s) => s.sender) || [])];
  const walletAddresses = wallets?.map((w) => w.wallet_address) || [];
  const matches = senderAddresses.filter((addr) => walletAddresses.includes(addr));

  console.log(`\nSenders in payments: ${senderAddresses.length}`);
  console.log(`Matching profile wallets: ${matches.length}`);
  if (matches.length > 0) {
    console.log("Matched addresses:", matches);
  } else {
    console.log("\n⚠️  No senders have connected their Twitter accounts yet");
    console.log("   Twitter handles will show once users link their accounts");
  }
}

checkTwitterHandles();
