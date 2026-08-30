import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: NextRequest) {
  try {
    const { orderId, orderAmount, email, message } = await request.json();

    if (!orderId || !orderAmount || !email || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Database configuration missing" },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    
    const { data, error } = await supabase.from("contact_submissions").insert([
      {
        order_id: orderId,
        order_amount: orderAmount,
        email: email,
        message: message,
        submitted_at: new Date().toISOString(),
      },
    ]).select();

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        { error: "Failed to save contact form" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Contact form submitted successfully",
      data,
    });
  } catch (error: any) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to submit contact form" },
      { status: 500 }
    );
  }
}
