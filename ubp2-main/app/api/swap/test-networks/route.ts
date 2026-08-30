import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const apiKey = process.env.SPLITNOW_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const networkIds = ["bsc", "bnb", "binance-smart-chain", "bnb-chain", "binancesmartchain"];
  const results: any = {};

  for (const networkId of networkIds) {
    try {
      const response = await fetch("https://api.splitnow.io/v1/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          fromAmount: 1,
          fromAssetId: "sol",
          fromNetworkId: "solana",
          toAssetId: "bnb",
          toNetworkId: networkId,
        }),
      });

      const data = await response.json();
      results[networkId] = {
        status: response.status,
        ok: response.ok,
        data: data,
      };
    } catch (error: any) {
      results[networkId] = {
        error: error.message,
      };
    }
  }

  return NextResponse.json(results);
}
