// =====================================================
// POST /api/embed — Embed a single scheme (admin use)
// =====================================================
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getEmbedding } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { scheme_id, text } = await req.json();
    if (!scheme_id || !text) {
      return NextResponse.json({ error: "scheme_id and text required" }, { status: 400 });
    }

    const embedding = await getEmbedding(text);
    const supabase = createAdminClient();

    const { error } = await supabase
      .from("schemes")
      .update({ embedding: JSON.stringify(embedding) })
      .eq("id", scheme_id);

    if (error) throw error;
    return NextResponse.json({ success: true, dimensions: embedding.length });
  } catch (error) {
    console.error("Embed error:", error);
    return NextResponse.json({ error: "Failed to generate embedding" }, { status: 500 });
  }
}
