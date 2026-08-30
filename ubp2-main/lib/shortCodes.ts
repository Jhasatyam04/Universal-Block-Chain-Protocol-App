

import type { SupabaseClient } from "@supabase/supabase-js";

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function generateShortCode(length: number = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * ALPHABET.length);
    code += ALPHABET[randomIndex];
  }
  return code;
}

export async function generateUniqueShortCode(
  supabase: SupabaseClient<any>,
  length: number = 6,
  maxAttempts: number = 5
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateShortCode(length);
    
    
    const { data, error } = await supabase
      .from("ubp_short_links")
      .select("id")
      .eq("id", code)
      .single();

    
    if (error && error.code === "PGRST116") {
      return code;
    }

    
    if (!error) {
      continue;
    }

    
    throw new Error(`Failed to check code uniqueness: ${error.message}`);
  }

  throw new Error(`Failed to generate unique code after ${maxAttempts} attempts`);
}

