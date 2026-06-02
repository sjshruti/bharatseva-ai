// =====================================================
// GET/POST /api/schemes — Scheme Search & CRUD
// =====================================================
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getEmbedding } from "@/lib/gemini";
import { similaritySearch } from "@/lib/rag/embeddings";

export const runtime = "nodejs";

// GET /api/schemes?category=agriculture&state=Rajasthan&q=kisan
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query     = searchParams.get("q");
    const category  = searchParams.get("category");
    const state     = searchParams.get("state");
    const limit     = parseInt(searchParams.get("limit") || "12");
    const page      = parseInt(searchParams.get("page") || "1");

    const supabase = createAdminClient();

    // Vector search if query provided
    if (query) {
      const embedding = await getEmbedding(query);
      const results = await similaritySearch(embedding, limit, {
        category: category || undefined,
        state: state || undefined,
        is_active: true,
      });
      return NextResponse.json({ schemes: results, total: results.length });
    }

    // Filter-based search
    let dbQuery = supabase
      .from("schemes")
      .select("*", { count: "exact" })
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (category) dbQuery = dbQuery.eq("category", category);
    if (state)    dbQuery = dbQuery.or(`state.is.null,state.eq.${state}`);

    const { data, error, count } = await dbQuery;
    if (error) throw error;

    return NextResponse.json({ schemes: data || [], total: count || 0, page, limit });
  } catch (error) {
    console.error("Schemes GET error:", error);
    return NextResponse.json({ error: "Failed to fetch schemes" }, { status: 500 });
  }
}
