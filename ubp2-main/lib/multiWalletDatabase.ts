

import { createSupabaseServerClient } from "./supabaseServer";

export type NetworkType = "solana" | "bnb-mainnet" | "bnb-testnet" | "eth-mainnet" | "eth-sepolia" | "base-mainnet" | "base-sepolia" | "ethereum" | "btc-mainnet" | "btc-testnet";
export type WalletType = "phantom" | "metamask" | "trust" | "leather" | "xverse" | "unisat" | "okx" | "other";

export interface UbpProfile {
  id: string;
  twitter_handle: string;
  twitter_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProfileWallet {
  id: string;
  profile_id: string;
  wallet_address: string;
  network: NetworkType;
  wallet_type: WalletType;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileWithWallets extends UbpProfile {
  wallets: ProfileWallet[];
}

export async function createProfile(twitterHandle: string, twitterId?: string): Promise<UbpProfile> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("ubp_profiles")
    .insert({
      twitter_handle: twitterHandle.toLowerCase().replace('@', ''),
      twitter_id: twitterId,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') { 
      throw new Error(`Twitter handle @${twitterHandle} is already claimed`);
    }
    throw new Error(`Failed to create profile: ${error.message}`);
  }

  return data as UbpProfile;
}

export async function addWalletToProfile(params: {
  twitterHandle: string;
  walletAddress: string;
  network: NetworkType;
  walletType: WalletType;
  isPrimary?: boolean;
}): Promise<ProfileWallet> {
  const supabase = createSupabaseServerClient();

  
  const { data: profile, error: profileError } = await supabase
    .from("ubp_profiles")
    .select("id")
    .eq("twitter_handle", params.twitterHandle.toLowerCase().replace('@', ''))
    .single();

  if (profileError || !profile) {
    throw new Error(`Profile @${params.twitterHandle} not found. Create profile first.`);
  }

  
  if (params.isPrimary) {
    await supabase
      .from("ubp_profile_wallets")
      .update({ is_primary: false })
      .eq("profile_id", profile.id)
      .eq("network", params.network);
  }

  const { data, error } = await supabase
    .from("ubp_profile_wallets")
    .insert({
      profile_id: profile.id,
      wallet_address: params.walletAddress,
      network: params.network,
      wallet_type: params.walletType,
      is_primary: params.isPrimary ?? false,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') { 
      throw new Error(`This wallet is already connected to @${params.twitterHandle} on ${params.network}`);
    }
    throw new Error(`Failed to add wallet: ${error.message}`);
  }

  return data as ProfileWallet;
}

export async function getProfile(twitterHandle: string): Promise<ProfileWithWallets | null> {
  const supabase = createSupabaseServerClient();

  const handle = twitterHandle.toLowerCase().replace('@', '');

  const { data: profile, error: profileError } = await supabase
    .from("ubp_profiles")
    .select("*")
    .eq("twitter_handle", handle)
    .single();

  if (profileError) {
    if (profileError.code === 'PGRST116') {
      return null; 
    }
    throw new Error(`Failed to get profile: ${profileError.message}`);
  }

  
  const { data: wallets, error: walletsError } = await supabase
    .from("ubp_profile_wallets")
    .select("*")
    .eq("profile_id", profile.id)
    .order("is_primary", { ascending: false })
    .order("created_at", { ascending: true });

  if (walletsError) {
    throw new Error(`Failed to get wallets: ${walletsError.message}`);
  }

  return {
    ...profile,
    wallets: wallets || [],
  } as ProfileWithWallets;
}

export async function getPrimaryWallet(
  twitterHandle: string,
  network: NetworkType
): Promise<ProfileWallet | null> {
  const supabase = createSupabaseServerClient();

  const handle = twitterHandle.toLowerCase().replace('@', '');

  
  const { data: profileData, error: profileError } = await supabase
    .from("ubp_profiles")
    .select("id")
    .eq("twitter_handle", handle)
    .single();

  if (profileError || !profileData) {
    return null;
  }

  
  const { data: wallets, error: walletError } = await supabase
    .from("ubp_profile_wallets")
    .select("*")
    .eq("profile_id", profileData.id)
    .eq("network", network)
    .order("is_primary", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1);

  if (walletError || !wallets || wallets.length === 0) {
    return null;
  }

  return wallets[0] as ProfileWallet;
}

export async function setPrimaryWallet(walletId: string): Promise<ProfileWallet> {
  const supabase = createSupabaseServerClient();

  
  const { data: wallet, error: getError } = await supabase
    .from("ubp_profile_wallets")
    .select("*")
    .eq("id", walletId)
    .single();

  if (getError || !wallet) {
    throw new Error("Wallet not found");
  }

  
  await supabase
    .from("ubp_profile_wallets")
    .update({ is_primary: false })
    .eq("profile_id", wallet.profile_id)
    .eq("network", wallet.network);

  
  const { data, error } = await supabase
    .from("ubp_profile_wallets")
    .update({ is_primary: true })
    .eq("id", walletId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to set primary wallet: ${error.message}`);
  }

  return data as ProfileWallet;
}

export async function removeWallet(walletId: string): Promise<void> {
  const supabase = createSupabaseServerClient();

  const { error } = await supabase
    .from("ubp_profile_wallets")
    .delete()
    .eq("id", walletId);

  if (error) {
    throw new Error(`Failed to remove wallet: ${error.message}`);
  }
}

export async function getWalletsForProfile(twitterHandle: string): Promise<ProfileWallet[]> {
  const profile = await getProfile(twitterHandle);
  return profile?.wallets || [];
}

export async function isWalletConnected(
  walletAddress: string,
  network: NetworkType
): Promise<{ connected: boolean; twitterHandle?: string }> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("ubp_profile_wallets")
    .select(`
      wallet_address,
      ubp_profiles!inner(twitter_handle)
    `)
    .eq("wallet_address", walletAddress)
    .eq("network", network)
    .single();

  if (error || !data) {
    return { connected: false };
  }

  return {
    connected: true,
    twitterHandle: (data as any).ubp_profiles.twitter_handle,
  };
}

export async function deleteProfile(twitterHandle: string): Promise<void> {
  const supabase = createSupabaseServerClient();

  const { error } = await supabase
    .from("ubp_profiles")
    .delete()
    .eq("twitter_handle", twitterHandle.toLowerCase().replace('@', ''));

  if (error) {
    throw new Error(`Failed to delete profile: ${error.message}`);
  }
}
