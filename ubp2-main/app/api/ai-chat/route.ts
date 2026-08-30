import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    
    const contents = [
      {
        role: "user",
        parts: [
          {
            text: `You are a helpful AI assistant for UBP (Universal Blockchain Protocol), a platform that enables cross-chain cryptocurrency swaps. 

Current features:
- SOL → ETH cross-chain swaps (working)
- ETH → SOL coming on 1st Feb 2026
- Transaction limits: $5 USD minimum, $250 USD maximum
- Swap time: 120-180 sec
- Networks: Solana (SOL) and Ethereum (ETH)

Help users with:
- Understanding how to perform swaps
- Wallet connection issues
- Transaction limits and fees
- Blockchain address formats
- General crypto questions

Be friendly, concise, and helpful. If you don't know something specific about UBP, be honest.`
          }
        ]
      }
    ];

    
    if (history && history.length > 0) {
      history.forEach((msg: { role: string; content: string }) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }]
        });
      });
    }

    
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Gemini API error: ${errorData}`);
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";

    return NextResponse.json({ response: aiResponse });
  } catch (error: any) {
    
    return NextResponse.json(
      { error: "Failed to get AI response" },
      { status: 500 }
    );
  }
}
