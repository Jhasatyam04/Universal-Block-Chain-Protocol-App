

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export async function GET(request: NextRequest) {
  try {
    
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.json(
        { error: "Code parameter is required" },
        { status: 400 }
      );
    }

    
    const supabase = createSupabaseServerClient();

    
    const { data, error } = await supabase
      .from("ubp_short_links")
      .select("full_ubp")
      .eq("id", code)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Short code not found" },
        { status: 404 }
      );
    }

    
    return NextResponse.json({
      ubp: data.full_ubp,
    });
  } catch (error) {
    console.error("Expand API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

