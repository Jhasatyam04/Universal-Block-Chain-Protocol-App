

import { NextRequest, NextResponse } from "next/server";
import { parseUbp } from "@/lib/ubpParser";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { generateUniqueShortCode } from "@/lib/shortCodes";

export async function POST(request: NextRequest) {
  try {
    
    const body = await request.json();
    const { ubp } = body;

    
    if (!ubp || typeof ubp !== "string") {
      return NextResponse.json(
        { error: "UBP string is required" },
        { status: 400 }
      );
    }

    
    const normalizedUbp = ubp.trim();

    if (!normalizedUbp) {
      return NextResponse.json(
        { error: "UBP string cannot be empty" },
        { status: 400 }
      );
    }

    
    try {
      parseUbp(normalizedUbp);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Invalid UBP format" },
        { status: 400 }
      );
    }

    
    let supabase;
    try {
      supabase = createSupabaseServerClient();
    } catch (clientError) {
      console.error("Failed to create Supabase client:", clientError);
      const errorMsg = clientError instanceof Error ? clientError.message : "Unknown error";
      
      
      const isEnvError = errorMsg.includes("environment variable") || 
                        errorMsg.includes("required");
      
      return NextResponse.json(
        { 
          error: isEnvError 
            ? errorMsg 
            : "Database connection failed. Please check configuration.",
          details: errorMsg
        },
        { status: 500 }
      );
    }

    
    let code;
    try {
      code = await generateUniqueShortCode(supabase, 6);
    } catch (codeError) {
      console.error("Failed to generate short code:", codeError);
      const errorMsg = codeError instanceof Error ? codeError.message : "Unknown error";
      return NextResponse.json(
        { 
          error: "Failed to generate short code",
          details: errorMsg
        },
        { status: 500 }
      );
    }

    
    const host = request.headers.get("host") || "localhost:3000";
    const protocol = request.headers.get("x-forwarded-proto") || "http";
    const baseUrl = `${protocol}://${host}`;

    
    const { error: insertError } = await supabase
      .from("ubp_short_links")
      .insert({
        id: code,
        full_ubp: normalizedUbp,
        created_at: new Date().toISOString(),
        clicks: 0,
      });

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      
      const isTableError = insertError.message?.includes("relation") || 
                          insertError.message?.includes("does not exist") ||
                          insertError.code === "42P01";
      
      return NextResponse.json(
        { 
          error: isTableError 
            ? "Database table not found. Please create the 'ubp_short_links' table in Supabase."
            : "Failed to create short link",
          details: insertError.message
        },
        { status: 500 }
      );
    }

    
    return NextResponse.json({
      code,
      shortUrl: `${baseUrl}/s/${code}`,
      ubps: `ubps:${code}`,
    });
  } catch (error) {
    console.error("Shorten API error:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      { 
        error: "Internal server error",
        details: errorMessage
      },
      { status: 500 }
    );
  }
}

