import { NextRequest, NextResponse } from "next/server";
import { SplitNOW } from "splitnow";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(
        { error: "Missing orderId parameter" },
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

    
    const status = await splitnow.getOrderStatus({ orderId });

    return NextResponse.json({
      success: true,
      status,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get order status" },
      { status: 500 }
    );
  }
}
