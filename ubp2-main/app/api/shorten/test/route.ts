

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export async function GET() {
  try {
    
    const hasUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
    const hasKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!hasUrl || !hasKey) {
      return NextResponse.json(
        {
          status: "error",
          message: "Missing environment variables",
          hasUrl,
          hasKey,
        },
        { status: 500 }
      );
    }

    
    let supabase;
    try {
      supabase = createSupabaseServerClient();
    } catch (error) {
      return NextResponse.json(
        {
          status: "error",
          message: "Failed to create Supabase client",
          error: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }

    
    const { data, error } = await supabase
      .from("ubp_short_links")
      .select("id")
      .limit(1);

    if (error) {
      
      const isTableError =
        error.message?.includes("relation") ||
        error.message?.includes("does not exist") ||
        error.code === "42P01";

      return NextResponse.json(
        {
          status: "error",
          message: isTableError
            ? "Table 'ubp_short_links' does not exist"
            : "Database query failed",
          error: error.message,
          code: error.code,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "success",
      message: "Supabase connection is working",
      tableExists: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: "Unexpected error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

