// =====================================================
// RAG Embeddings — Store and retrieve vector embeddings
// Uses Supabase pgvector for similarity search
// =====================================================
import { createAdminClient } from "@/lib/supabase/server";
import { getEmbedding } from "@/lib/gemini";
import type { Scheme } from "@/types";

/**
 * Generate and store embedding for a scheme
 */
export async function embedScheme(schemeId: string, text: string): Promise<void> {
  const supabase = createAdminClient();
  const embedding = await getEmbedding(text);
  
  const { error } = await supabase
    .from("schemes")
    .update({ embedding: JSON.stringify(embedding) })
    .eq("id", schemeId);

  if (error) throw new Error(`Failed to store embedding: ${error.message}`);
}

/**
 * Build a rich text representation of a scheme for embedding
 * More context = better retrieval quality
 */
export function buildSchemeEmbeddingText(scheme: Scheme): string {
  const parts = [
    `Scheme: ${scheme.name}`,
    scheme.name_hindi ? `Hindi name: ${scheme.name_hindi}` : "",
    `Ministry: ${scheme.ministry}`,
    `Category: ${scheme.category}`,
    `Description: ${scheme.description}`,
    `Benefits: ${scheme.benefits.join(", ")}`,
    `Tags: ${scheme.tags.join(", ")}`,
    scheme.eligibility_criteria.occupation?.length
      ? `For: ${scheme.eligibility_criteria.occupation.join(", ")}`
      : "",
    scheme.eligibility_criteria.caste?.length
      ? `Caste: ${scheme.eligibility_criteria.caste.join(", ")}`
      : "",
    scheme.eligibility_criteria.income_limit
      ? `Income limit: Rs ${scheme.eligibility_criteria.income_limit}`
      : "",
    scheme.state ? `State: ${scheme.state}` : "Central scheme (all India)",
  ];
  
  return parts.filter(Boolean).join(". ");
}

/**
 * Similarity search using pgvector
 * Returns top-k most relevant schemes for a query
 */
export async function similaritySearch(
  queryEmbedding: number[],
  limit = 10,
  filters?: { state?: string; category?: string; is_active?: boolean }
): Promise<Scheme[]> {
  const supabase = createAdminClient();

  // Use pgvector's cosine similarity function
  let query = supabase.rpc("match_schemes", {
    query_embedding: queryEmbedding,
    match_threshold: 0.2,
    match_count: 1000,
  });

  // Post-filter by state (central schemes + user's state)
  // Note: filtering is done in the DB function for efficiency

  const { data, error } = await query;
  if (error) {
    console.error("Similarity search error:", error);
    // Fallback to text search if vector search fails
    return fallbackTextSearch(limit, filters);
  }

  // Apply additional filters if provided
  let results = (data as Scheme[]) || [];
  if (filters?.category) {
    results = results.filter((s) => s.category === filters.category);
  }
  if (filters?.is_active !== undefined) {
    results = results.filter((s) => s.is_active === filters.is_active);
  }

  return results;
}

/**
 * Fallback full-text search when vector search fails
 */
async function fallbackTextSearch(
  limit: number,
  filters?: { state?: string; category?: string; is_active?: boolean }
): Promise<Scheme[]> {
  const supabase = createAdminClient();
  
  let query = supabase
    .from("schemes")
    .select("*")
    .eq("is_active", filters?.is_active ?? true)
    .limit(limit);

  if (filters?.category) query = query.eq("category", filters.category);
  if (filters?.state) {
    query = query.or(`state.is.null,state.eq.${filters.state}`);
  }

  const { data } = await query;
  return (data as Scheme[]) || [];
}
