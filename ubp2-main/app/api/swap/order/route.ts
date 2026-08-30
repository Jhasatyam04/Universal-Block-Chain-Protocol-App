import { NextRequest, NextResponse } from "next/server";
import { SplitNOW } from "splitnow";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      quoteId, 
      fromAmount, 
      fromAssetId, 
      fromNetworkId,
      recipientAddress,
      toAssetId,
      toNetworkId,
      exchangerId 
    } = body;

    
    if (!quoteId || !fromAmount || !fromAssetId || !fromNetworkId || !recipientAddress || !toAssetId || !toNetworkId) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    
    const apiKey = process.env.SPLITNOW_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API not configured" },
        { status: 500 }
      );
    }

    const splitnow = new SplitNOW({ apiKey });

    
    
    const order = await splitnow.createAndFetchOrder({
      quoteId,
      fromAmount: parseFloat(fromAmount),
      fromAssetId: fromAssetId.toLowerCase(),
      fromNetworkId: fromNetworkId.toLowerCase(),
      walletDistributions: [
        {
          toAddress: recipientAddress,
          toPctBips: 10000, 
          toAssetId: toAssetId.toLowerCase(),
          toNetworkId: toNetworkId.toLowerCase(),
          toExchangerId: exchangerId || "binance", 
        },
      ],
    });

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}
