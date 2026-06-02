// =====================================================
// GET /api/chat-history — Fetch user's chat sessions
// =====================================================
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ sessions: [] });

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("chat_sessions")
      .select("id, title, language, created_at, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(20);

    if (error) throw error;
    return NextResponse.json({ sessions: data || [] });
  } catch (error) {
    console.error("Chat history error:", error);
    return NextResponse.json({ sessions: [] });
  }
}