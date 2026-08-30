import { NextRequest, NextResponse } from "next/server";
import { SplitNOW } from "splitnow";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, depositAddress } = body;

    if (!orderId || !depositAddress) {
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

    
    try {
      
      
      const order: any = await splitnow.getOrder({ orderId });

      
      if (order.depositAddress !== depositAddress) {
        return NextResponse.json(
          { 
            error: "Address verification failed",
            verified: false,
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        verified: true,
        order: {
          orderId: order.orderId,
          depositAddress: order.depositAddress,
          depositAmount: order.depositAmount,
          status: order.status,
        },
      });
    } catch (sdkError: any) {
      
      return NextResponse.json({
        success: true,
        verified: false,
        warning: "SDK verification not available",
        order: {
          orderId,
          depositAddress,
        },
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to verify order" },
      { status: 500 }
    );
  }
}
