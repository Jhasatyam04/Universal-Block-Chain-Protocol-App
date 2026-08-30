

import { parseUbp, ParsedUbp } from "./ubpParser";

export type UbpPayRequest = {
  chain: "sol";
  type: "pay";
  recipient: string;
  amount: number; 
  asset: "SOL";
  memo?: string;
};

export function parseUbpPay(raw: string): UbpPayRequest {
  
  const parsed: ParsedUbp = parseUbp(raw);

  
  if (parsed.chain !== "sol") {
    throw new Error("UBP payment only supports Solana (sol) chain");
  }

  
  if (parsed.type !== "pay") {
    throw new Error("Invalid UBP payment type");
  }

  
  const recipient = parsed.value;
  if (!recipient) {
    throw new Error("Recipient address is required");
  }

  
  const params = new URLSearchParams(parsed.query || "");

  
  const amountStr = params.get("amount");
  if (!amountStr) {
    throw new Error("UBP payment missing amount");
  }
  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) {
    throw new Error("UBP payment amount must be a positive number");
  }

  
  const asset = params.get("asset");
  if (!asset) {
    throw new Error("UBP payment missing asset parameter");
  }
  if (asset !== "SOL") {
    throw new Error("UBP payment only supports asset=SOL");
  }

  
  const memo = params.get("memo") || undefined;

  return {
    chain: "sol",
    type: "pay",
    recipient,
    amount,
    asset: "SOL",
    memo,
  };
}

