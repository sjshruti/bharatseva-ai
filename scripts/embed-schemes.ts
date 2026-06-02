// =====================================================
// Embedding Script — Generate vector embeddings for all schemes
// Run AFTER seed: npx tsx scripts/embed-schemes.ts
// =====================================================
import { createClient } from "@supabase/supabase-js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

function buildEmbeddingText(scheme: Record<string, unknown>): string {
  const eligibility = scheme.eligibility_criteria as Record<string, unknown> || {};
  const benefits = (scheme.benefits as string[]) || [];
  const tags = (scheme.tags as string[]) || [];

  const parts = [
    `Scheme: ${scheme.name}`,
    scheme.name_hindi ? `Hindi: ${scheme.name_hindi}` : "",
    `Ministry: ${scheme.ministry}`,
    `Category: ${scheme.category}`,
    `Description: ${scheme.description}`,
    `Benefits: ${benefits.join(", ")}`,
    `Tags: ${tags.join(", ")}`,
    eligibility.occupation ? `For: ${(eligibility.occupation as string[]).join(", ")}` : "",
    eligibility.caste ? `Caste: ${(eligibility.caste as string[]).join(", ")}` : "",
    eligibility.income_limit ? `Income limit: Rs ${eligibility.income_limit}` : "",
    eligibility.custom_rules ? `Rules: ${(eligibility.custom_rules as string[]).join(". ")}` : "",
    scheme.state ? `State: ${scheme.state}` : "Central scheme all India",
    scheme.funding_amount ? `Amount: ${scheme.funding_amount}` : "",
  ];

  return parts.filter(Boolean).join(". ");
}

async function getEmbedding(text: string): Promise<number[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${process.env.GOOGLE_AI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/gemini-embedding-2",
        content: { parts: [{ text }] },
      }),
    }
  );
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.embedding.values;
}

async function embedAllSchemes() {
  console.log("🧠 Generating embeddings for all schemes...\n");

  // Fetch all schemes without embeddings
  const { data: schemes, error } = await supabase
    .from("schemes")
    .select("id, name, name_hindi, ministry, category, description, benefits, tags, eligibility_criteria, state, funding_amount")
    .is("embedding", null);

  if (error) {
    console.error("❌ Failed to fetch schemes:", error.message);
    process.exit(1);
  }

  if (!schemes || schemes.length === 0) {
    console.log("✅ All schemes already have embeddings!");
    return;
  }

  console.log(`📋 Found ${schemes.length} schemes to embed\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const scheme of schemes) {
    try {
      const text = buildEmbeddingText(scheme as Record<string, unknown>);
      const embedding = await getEmbedding(text);

      const { error: updateError } = await supabase
        .from("schemes")
        .update({ embedding: JSON.stringify(embedding) })
        .eq("id", scheme.id);

      if (updateError) {
        console.error(`❌ Failed to save embedding for ${scheme.name}:`, updateError.message);
        errorCount++;
      } else {
        console.log(`✅ Embedded: ${scheme.name} (${embedding.length} dimensions)`);
        successCount++;
      }

      // Rate limiting — text-embedding-004 is generous but be safe
      await new Promise((resolve) => setTimeout(resolve, 200));
    } catch (err) {
      console.error(`❌ Error embedding ${scheme.name}:`, err);
      errorCount++;
    }
  }

  console.log(`\n📊 Embedding Results: ${successCount} succeeded, ${errorCount} failed`);
  console.log("🎉 Embedding complete! Your RAG pipeline is ready.");
  console.log("🚀 Run: npm run dev");
}

embedAllSchemes().catch(console.error);
