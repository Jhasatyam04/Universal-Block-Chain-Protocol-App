

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export interface UbpProfile {
  id: string;
  twitter_handle: string;
  twitter_user_id?: string;
  wallet_address: string;
  network: string;
  created_at: string;
  updated_at: string;
  last_used_at?: string;
  is_active: boolean;
}

export type NetworkType = 'mainnet' | 'devnet' | 'bnb' | 'bnb-mainnet' | 'bnb-testnet';

export interface CreateProfileData {
  twitter_handle: string;
  twitter_user_id?: string;
  wallet_address: string;
  network?: NetworkType | string;
}

export interface UpdateProfileData {
  wallet_address?: string;
  network?: string;
  last_used_at?: string;
  is_active?: boolean;
}

export async function createProfile(data: CreateProfileData): Promise<UbpProfile> {
  const { twitter_handle, twitter_user_id, wallet_address, network = 'mainnet' } = data;

  
  const normalizedHandle = twitter_handle.toLowerCase().replace(/^@/, '');

  const { data: profile, error } = await supabase
    .from('ubp_profiles')
    .insert({
      twitter_handle: normalizedHandle,
      twitter_user_id,
      wallet_address,
      network,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating profile:', error);
    throw new Error(`Failed to create profile: ${error.message}`);
  }

  return profile;
}

export async function getProfileByHandle(handle: string): Promise<UbpProfile | null> {
  
  const normalizedHandle = handle.toLowerCase().replace(/^@/, '');

  const { data: profile, error } = await supabase
    .from('ubp_profiles')
    .select('*')
    .eq('twitter_handle', normalizedHandle)
    .eq('is_active', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      
      return null;
    }
    console.error('Error fetching profile by handle:', error);
    throw new Error(`Failed to fetch profile: ${error.message}`);
  }

  return profile;
}

export async function getProfileByWallet(walletAddress: string): Promise<UbpProfile | null> {
  const { data: profile, error } = await supabase
    .from('ubp_profiles')
    .select('*')
    .eq('wallet_address', walletAddress)
    .eq('is_active', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      
      return null;
    }
    console.error('Error fetching profile by wallet:', error);
    throw new Error(`Failed to fetch profile: ${error.message}`);
  }

  return profile;
}

export async function updateProfile(
  handle: string,
  updates: UpdateProfileData
): Promise<UbpProfile> {
  
  const normalizedHandle = handle.toLowerCase().replace(/^@/, '');

  const { data: profile, error } = await supabase
    .from('ubp_profiles')
    .update(updates)
    .eq('twitter_handle', normalizedHandle)
    .select()
    .single();

  if (error) {
    console.error('Error updating profile:', error);
    throw new Error(`Failed to update profile: ${error.message}`);
  }

  return profile;
}

export async function deleteProfile(handle: string): Promise<void> {
  
  const normalizedHandle = handle.toLowerCase().replace(/^@/, '');

  const { error } = await supabase
    .from('ubp_profiles')
    .update({ is_active: false })
    .eq('twitter_handle', normalizedHandle);

  if (error) {
    console.error('Error deleting profile:', error);
    throw new Error(`Failed to delete profile: ${error.message}`);
  }
}

export async function listProfiles(
  limit: number = 100,
  offset: number = 0
): Promise<UbpProfile[]> {
  const { data: profiles, error } = await supabase
    .from('ubp_profiles')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error('Error listing profiles:', error);
    throw new Error(`Failed to list profiles: ${error.message}`);
  }

  return profiles || [];
}

export async function markProfileUsed(handle: string): Promise<void> {
  
  const normalizedHandle = handle.toLowerCase().replace(/^@/, '');

  const { error } = await supabase
    .from('ubp_profiles')
    .update({ last_used_at: new Date().toISOString() })
    .eq('twitter_handle', normalizedHandle);

  if (error) {
    console.error('Error marking profile as used:', error);
    
  }
}

export async function getProfileStats(): Promise<{
  total_profiles: number;
  active_profiles: number;
  profiles_last_24h: number;
  profiles_last_7d: number;
}> {
  const { data, error } = await supabase.rpc('get_profile_stats');

  if (error) {
    console.error('Error fetching profile stats:', error);
    throw new Error(`Failed to fetch profile stats: ${error.message}`);
  }

  return data[0];
}
