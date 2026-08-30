

import { createSupabaseServerClient } from "./supabaseServer";

export type PaymentStatus = "pending" | "confirmed" | "failed";

export type Payment = {
  id: string;
  sender: string;
  recipient: string;
  amount: number;
  asset: string; 
  network?: string; 
  memo?: string;
  transaction_signature?: string;
  blockhash?: string;
  slot?: number;
  status: PaymentStatus;
  error_message?: string;
  created_at: string;
  confirmed_at?: string;
  ubp_string?: string;
  user_agent?: string;
  ip_address?: string;
};

export type CreatePaymentParams = {
  sender: string;
  recipient: string;
  amount: number;
  asset?: string; 
  network?: string; 
  memo?: string;
  ubp_string?: string;
  user_agent?: string;
  ip_address?: string;
};

export type UpdatePaymentParams = {
  transaction_signature?: string;
  blockhash?: string;
  slot?: number;
  status?: PaymentStatus;
  error_message?: string;
  confirmed_at?: string;
};

export async function createPayment(params: CreatePaymentParams): Promise<Payment> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("ubp_payments")
    .insert({
      sender: params.sender,
      recipient: params.recipient,
      amount: params.amount,
      asset: params.asset || "SOL",
      network: params.network || "mainnet",
      memo: params.memo,
      ubp_string: params.ubp_string,
      user_agent: params.user_agent,
      ip_address: params.ip_address,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create payment: ${error.message}`);
  }

  return data as Payment;
}

export async function updatePayment(
  id: string,
  params: UpdatePaymentParams
): Promise<Payment> {
  const supabase = createSupabaseServerClient();

  const updateData: any = { ...params };
  
  
  if (params.status === "confirmed" && !params.confirmed_at) {
    updateData.confirmed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("ubp_payments")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update payment: ${error.message}`);
  }

  return data as Payment;
}

export async function getPaymentById(id: string): Promise<Payment | null> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("ubp_payments")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      
      return null;
    }
    throw new Error(`Failed to get payment: ${error.message}`);
  }

  return data as Payment;
}

export async function getPaymentBySignature(signature: string): Promise<Payment | null> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("ubp_payments")
    .select("*")
    .eq("transaction_signature", signature)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      
      return null;
    }
    throw new Error(`Failed to get payment by signature: ${error.message}`);
  }

  return data as Payment;
}

export async function listPayments(options?: {
  sender?: string;
  recipient?: string;
  status?: PaymentStatus;
  network?: string;
  limit?: number;
  offset?: number;
}): Promise<Payment[]> {
  const supabase = createSupabaseServerClient();

  let query = supabase
    .from("ubp_payments")
    .select("*")
    .order("created_at", { ascending: false });

  if (options?.sender) {
    query = query.eq("sender", options.sender);
  }

  if (options?.recipient) {
    query = query.eq("recipient", options.recipient);
  }

  if (options?.status) {
    query = query.eq("status", options.status);
  }

  if (options?.network) {
    query = query.eq("network", options.network);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to list payments: ${error.message}`);
  }

  return data as Payment[];
}

export async function getPaymentsByWallet(
  walletAddress: string,
  limit: number = 50
): Promise<Payment[]> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("ubp_payments")
    .select("*")
    .or(`sender.eq.${walletAddress},recipient.eq.${walletAddress}`)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to get payments by wallet: ${error.message}`);
  }

  return data as Payment[];
}

export async function getPaymentStats(): Promise<{
  total_payments: number;
  total_volume: number;
  successful_payments: number;
  failed_payments: number;
  pending_payments: number;
}> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.rpc("get_payment_stats");

  if (error) {
    throw new Error(`Failed to get payment stats: ${error.message}`);
  }

  return {
    total_payments: Number(data[0]?.total_payments || 0),
    total_volume: Number(data[0]?.total_volume || 0),
    successful_payments: Number(data[0]?.successful_payments || 0),
    failed_payments: Number(data[0]?.failed_payments || 0),
    pending_payments: Number(data[0]?.pending_payments || 0),
  };
}

export async function confirmPayment(
  id: string,
  signature: string,
  slot?: number
): Promise<Payment> {
  return updatePayment(id, {
    transaction_signature: signature,
    slot,
    status: "confirmed",
  });
}

export async function failPayment(id: string, errorMessage: string): Promise<Payment> {
  return updatePayment(id, {
    status: "failed",
    error_message: errorMessage,
  });
}
