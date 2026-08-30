

import { NextRequest, NextResponse } from "next/server";
import { createPayment, CreatePaymentParams } from "@/lib/paymentDatabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    
    if (!body.sender || !body.recipient || !body.amount) {
      return NextResponse.json(
        { error: "Missing required fields: sender, recipient, amount" },
        { status: 400 }
      );
    }

    
    if (typeof body.amount !== "number" || body.amount <= 0) {
      return NextResponse.json(
        { error: "Amount must be a positive number" },
        { status: 400 }
      );
    }

    
    const validAssets = ["SOL", "BNB", "ETH"];
    const asset = body.asset?.toUpperCase() || "SOL";
    if (!validAssets.includes(asset)) {
      return NextResponse.json(
        { error: `Invalid asset type. Supported: ${validAssets.join(", ")}` },
        { status: 400 }
      );
    }

    
    let network = body.network || "mainnet";
    if (asset === "BNB") {
      const validBnbNetworks = ["bnb", "bnb-mainnet", "bnb-testnet"];
      if (!validBnbNetworks.includes(network) && network === "mainnet") {
        network = "bnb-mainnet"; 
      }
    } else if (asset === "ETH") {
      const validEthNetworks = ["eth", "eth-mainnet", "ethereum"];
      if (!validEthNetworks.includes(network) && network === "mainnet") {
        network = "eth-mainnet"; 
      }
    }

    
    const userAgent = request.headers.get("user-agent") || undefined;
    const ipAddress = 
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      undefined;

    const params: CreatePaymentParams = {
      sender: body.sender,
      recipient: body.recipient,
      amount: body.amount,
      asset: asset,
      network: network,
      memo: body.memo,
      ubp_string: body.ubp_string,
      user_agent: userAgent,
      ip_address: ipAddress,
    };

    const payment = await createPayment(params);

    return NextResponse.json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Error creating payment:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create payment" },
      { status: 500 }
    );
  }
}
