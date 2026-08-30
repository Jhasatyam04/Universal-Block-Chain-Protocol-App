

import { NextRequest, NextResponse } from "next/server";
import { updatePayment, getPaymentById } from "@/lib/paymentDatabase";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    
    const existingPayment = await getPaymentById(id);
    if (!existingPayment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    
    const payment = await updatePayment(id, body);

    return NextResponse.json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Error updating payment:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update payment" },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const payment = await getPaymentById(id);

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Error getting payment:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to get payment" },
      { status: 500 }
    );
  }
}
