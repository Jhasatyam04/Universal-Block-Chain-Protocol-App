

const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing environment variables");
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSetup() {
  console.log("\n🔍 Checking Leaderboard Database Setup...\n");

  try {
    
    console.log("1️⃣ Checking materialized view 'sender_leaderboard'...");
    const { data: viewData, error: viewError } = await supabase
      .from("sender_leaderboard")
      .select("*")
      .limit(1);

    if (viewError) {
      console.log("❌ Materialized view NOT found");
      console.log("   Error:", viewError.message);
      console.log("\n⚠️  You need to run LEADERBOARD_DATABASE_SETUP.sql in Supabase SQL Editor");
      console.log("   Steps:");
      console.log("   1. Go to Supabase Dashboard > SQL Editor");
      console.log("   2. Copy the contents of LEADERBOARD_DATABASE_SETUP.sql");
      console.log("   3. Paste and run the SQL");
      return;
    }

    console.log("✅ Materialized view exists");
    console.log(`   Rows: ${viewData?.length || 0}`);
    if (viewData && viewData.length > 0) {
      console.log("   Sample:", JSON.stringify(viewData[0], null, 2));
    }

    
    console.log("\n2️⃣ Checking function 'get_top_senders'...");
    const { data: funcData, error: funcError } = await supabase.rpc("get_top_senders", {
      limit_count: 1,
      asset_filter: null,
    });

    if (funcError) {
      console.log("❌ Function NOT found or has errors");
      console.log("   Error:", funcError.message);
      console.log("\n⚠️  You need to run LEADERBOARD_DATABASE_SETUP.sql in Supabase SQL Editor");
      return;
    }

    console.log("✅ Function exists and working");
    console.log(`   Returns: ${funcData?.length || 0} rows`);
    if (funcData && funcData.length > 0) {
      console.log("   Sample:", JSON.stringify(funcData[0], null, 2));
    }

    
    console.log("\n3️⃣ Checking if trigger is set up...");
    console.log("   (Cannot directly query triggers via API, but can test by making a payment)");

    console.log("\n✅ All checks passed!");
    console.log("\n📊 Your leaderboard setup is complete and ready to use!");

  } catch (error) {
    console.error("\n❌ Unexpected error:", error);
  }
}

checkSetup();
