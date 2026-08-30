

import { NextResponse } from "next/server";
import { getPaymentStats } from "@/lib/paymentDatabase";

export async function GET() {
  try {
    const stats = await getPaymentStats();

    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error("Error getting payment stats:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to get payment stats" },
      { status: 500 }
    );
  }
}
