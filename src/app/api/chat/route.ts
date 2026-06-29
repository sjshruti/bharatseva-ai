// =====================================================
// POST /api/chat — Main RAG Chat Endpoint
// Orchestrates: profile extraction → retrieval → Gemini response
// =====================================================
import { NextRequest, NextResponse } from "next/server";
import { retrieveRelevantSchemes, buildRAGContext } from "@/lib/rag/retrieval";
import { generateRAGResponse, extractProfileFromText } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { detectLanguage } from "@/lib/utils";
import type { ChatRequest } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const { message, session_id, user_profile, history = [] } = body;

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Detect language from user message
    const language = detectLanguage(message);

    // Extract profile information from the message text
    let extractedProfile: Record<string, unknown> = {};
try {
  extractedProfile = await extractProfileFromText(message);
} catch {
  // Skip if quota exceeded
}
    const mergedProfile = { ...user_profile, ...extractedProfile };

    // Retrieve relevant schemes using RAG pipeline
    const schemeMatches = await retrieveRelevantSchemes(message, mergedProfile);

    // Build context for Gemini
    const ragContext = buildRAGContext(schemeMatches);
    const profileText = JSON.stringify(mergedProfile, null, 2);

    // Convert history to Gemini format
    const geminiHistory = history.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user" as "user" | "model",
      parts: [{ text: msg.content }],
    }));

    // Generate response with Gemini
   // Generate response with Gemini
   let responseText = "";
   try {
     responseText = await generateRAGResponse(
       message,
       ragContext,
       profileText,
       geminiHistory,
       language
     );
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (/429|503|Service Unavailable|temporarily unavailable|rate limit/i.test(errMsg)) {
        responseText = language === "hi"
          ? "⚠️ AI सेवा अस्थायी रूप से अनुपलब्ध है। कृपया कुछ समय बाद पुनः प्रयास करें।"
          : "⚠️ AI service is temporarily unavailable. Please try again later.";
      } else {
        throw err;
      }
    }

    // Store session if session_id provided
    // Store session — create or update
    const supabase = createAdminClient();
    const sessionId = session_id || crypto.randomUUID();
    // Get logged in user if any
    // Get logged in user if any
    let userId: string | null = null;
    try {
      const routeSupabase = createRouteHandlerClient({ cookies });
      const { data: { user } } = await routeSupabase.auth.getUser();
      userId = user?.id || null;
    } catch {
      // Anonymous user — no auth
    }

    const newMessages = [
      { role: "user",      content: message,      timestamp: new Date().toISOString() },
      { role: "assistant", content: responseText,  timestamp: new Date().toISOString(), schemes: schemeMatches.slice(0, 3) },
    ];

    if (session_id) {
      // Update existing session
      const { data: existing } = await supabase
        .from("chat_sessions")
        .select("messages")
        .eq("id", session_id)
        .single();

      const existingMessages = (existing?.messages as unknown[]) || [];
      await supabase
        .from("chat_sessions")
        .update({
          messages: [...existingMessages, ...newMessages],
          updated_at: new Date().toISOString(),
        })
        .eq("id", session_id);
      } else {
        // Create new session
        const { error: insertError } = await supabase
          .from("chat_sessions")
          .insert({
            id: sessionId,
            user_id: userId,
            title: message.slice(0, 50),
            messages: newMessages,
            language,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        if (insertError) {
          console.error("❌ Session insert error:", insertError.message);
        } else {
          console.log("✅ Session saved:", sessionId, "userId:", userId);
        }
      }

    return NextResponse.json({
      message: responseText,
      schemes: schemeMatches,
      session_id: sessionId,
      detected_profile: extractedProfile,
      language,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process your request. Please try again." },
      { status: 500 }
    );
  }
}
