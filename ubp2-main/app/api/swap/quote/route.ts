import { NextRequest, NextResponse } from "next/server";
import { SplitNOW } from "splitnow";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromAmount, fromAssetId, fromNetworkId, toAssetId, toNetworkId } = body;

    
    if (!fromAmount || !fromAssetId || !fromNetworkId || !toAssetId || !toNetworkId) {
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

    
    console.log("Quote request:", {
      fromAmount: parseFloat(fromAmount),
      fromAssetId: fromAssetId.toLowerCase(),
      fromNetworkId: fromNetworkId.toLowerCase(),
      toAssetId: toAssetId.toLowerCase(),
      toNetworkId: toNetworkId.toLowerCase(),
    });

    
    const quote = await splitnow.createAndFetchQuote({
      fromAmount: parseFloat(fromAmount),
      fromAssetId: fromAssetId.toLowerCase(),
      fromNetworkId: fromNetworkId.toLowerCase(),
      toAssetId: toAssetId.toLowerCase(),
      toNetworkId: toNetworkId.toLowerCase(),
    });

    console.log("Quote response:", quote);

    return NextResponse.json({
      success: true,
      quote,
    });
  } catch (error: any) {
    console.error("Quote API error:", error.message || error);
    return NextResponse.json(
      { error: error.message || "Failed to create quote" },
      { status: 500 }
    );
  }
}
