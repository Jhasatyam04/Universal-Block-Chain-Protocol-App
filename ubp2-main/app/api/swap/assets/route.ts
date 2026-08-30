import { NextRequest, NextResponse } from "next/server";
import { SplitNOW } from "splitnow";

export async function GET(request: NextRequest) {
  try {
    
    const apiKey = process.env.SPLITNOW_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API not configured" },
        { status: 500 }
      );
    }

    const splitnow = new SplitNOW({ apiKey });

    
    const assets = await splitnow.getAssets();

    return NextResponse.json({
      success: true,
      assets,
      availableNetworks: [...new Set(assets.map(a => a.networkId))],
      availableSymbols: [...new Set(assets.map(a => a.symbol))],
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch assets" },
      { status: 500 }
    );
  }
}
