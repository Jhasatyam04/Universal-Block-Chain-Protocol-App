

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type") || "recipients"; 
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const network = searchParams.get("network") || null;

    const supabase = createSupabaseServerClient();

    
    if (type === "recipients") {
      
      let query = supabase
        .from("ubp_payments")
        .select("recipient, amount, asset, network")
        .eq("status", "confirmed");

      if (network) {
        query = query.eq("network", network);
      }

      const { data: payments, error } = await query;

      if (error) {
        throw new Error(`Failed to fetch payments: ${error.message}`);
      }

      
      const recipientMap = new Map<string, { total: number; count: number; asset: string }>();

      payments?.forEach((payment) => {
        const recipient = payment.recipient;
        const amount = Number(payment.amount);
        const existing = recipientMap.get(recipient) || { total: 0, count: 0, asset: payment.asset || "SOL" };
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
        .slice(0, limit);

      
      
      const addresses = leaderboard.map((entry) => entry.address);
      const { data: wallets } = await supabase
        .from("ubp_profile_wallets")
        .select("wallet_address, ubp_profiles!inner(twitter_handle)")
        .in("wallet_address", addresses);

      
      const addressToHandle = new Map<string, string>();
      wallets?.forEach((wallet: any) => {
        if (wallet.ubp_profiles?.twitter_handle) {
          addressToHandle.set(wallet.wallet_address, wallet.ubp_profiles.twitter_handle);
        }
      });

      
      const missingAddresses = addresses.filter((addr) => !addressToHandle.has(addr));
      if (missingAddresses.length > 0) {
        const { data: profiles } = await supabase
          .from("ubp_profiles")
          .select("twitter_handle, wallet_address")
          .in("wallet_address", missingAddresses);

        profiles?.forEach((profile: any) => {
          if (profile.wallet_address && profile.twitter_handle && !addressToHandle.has(profile.wallet_address)) {
            addressToHandle.set(profile.wallet_address, profile.twitter_handle);
          }
        });
      }

      
      const leaderboardWithHandles = leaderboard.map((entry) => ({
        ...entry,
        twitter_handle: addressToHandle.get(entry.address) || null,
      }));

      return NextResponse.json({
        success: true,
        type: "recipients",
        leaderboard: leaderboardWithHandles,
      });
    } else {
      
      
      const { data, error } = await supabase.rpc("get_top_senders", {
        limit_count: limit,
        asset_filter: network || null,
      });

      if (error) {
        throw new Error(`Failed to fetch senders: ${error.message}`);
      }

      
      const leaderboard = (data || []).map((entry: any) => ({
        address: entry.address,
        total: Number(entry.total),
        count: entry.count,
        asset: entry.asset,
        twitter_handle: entry.twitter_handle || null,
        display_name: entry.display_name || null,
        first_transaction_at: entry.first_transaction_at,
        last_transaction_at: entry.last_transaction_at,
      }));

      return NextResponse.json({
        success: true,
        type: "senders",
        leaderboard,
      });
    }
  } catch (error) {
    console.error("Error getting leaderboard:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to get leaderboard" },
      { status: 500 }
    );
  }
}

