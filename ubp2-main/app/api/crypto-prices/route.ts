

import { NextResponse } from "next/server";
import { SplitNOW } from "splitnow";

let cachedPrices: {
  prices: { solana: number; binancecoin: number; ethereum: number; bitcoin: number };
  timestamp: number;
} | null = null;

const CACHE_TTL = 10000; 

export async function GET() {
  try {
    
    if (cachedPrices && Date.now() - cachedPrices.timestamp < CACHE_TTL) {
      return NextResponse.json({
        success: true,
        prices: cachedPrices.prices,
        cached: true,
      });
    }

    
    const apiKey = process.env.SPLITNOW_API_KEY;
    if (!apiKey) {
      throw new Error("SplitNOW API key not configured");
    }

    const splitnow = new SplitNOW({ apiKey });

    
    const assetPrices = await splitnow.getAssetPrices() as { [key: string]: number };
    
    console.log("SplitNOW asset prices:", assetPrices);

    const prices = {
      solana: assetPrices.sol || assetPrices.SOL || 0,
      binancecoin: assetPrices.bnb || assetPrices.BNB || 0,
      ethereum: assetPrices.eth || assetPrices.ETH || 0,
      bitcoin: assetPrices.btc || assetPrices.BTC || 0,
    };

    
    cachedPrices = {
      prices,
      timestamp: Date.now(),
    };

    return NextResponse.json({
      success: true,
      prices,
      cached: false,
    });
  } catch (error) {
    console.error('Error fetching crypto prices:', error);
    
    
    if (cachedPrices) {
      return NextResponse.json({
        success: true,
        prices: cachedPrices.prices,
        cached: true,
        stale: true,
      });
    }

    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch crypto prices' 
      },
      { status: 500 }
    );
  }
}
