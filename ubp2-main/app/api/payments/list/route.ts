

import { NextRequest, NextResponse } from "next/server";
import { listPayments, getPaymentsByWallet, PaymentStatus } from "@/lib/paymentDatabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const wallet = searchParams.get("wallet");
    const sender = searchParams.get("sender");
    const recipient = searchParams.get("recipient");
    const status = searchParams.get("status") as PaymentStatus | null;
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    let payments;

    if (wallet) {
      
      payments = await getPaymentsByWallet(wallet, limit);
    } else {
      
      payments = await listPayments({
        sender: sender || undefined,
        recipient: recipient || undefined,
        status: status || undefined,
        limit,
        offset,
      });
    }

    return NextResponse.json({
      success: true,
      payments,
      count: payments.length,
    });
  } catch (error) {
    console.error("Error listing payments:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to list payments" },
      { status: 500 }
    );
  }
}
