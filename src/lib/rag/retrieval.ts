// =====================================================
// RAG Retrieval Pipeline
// Orchestrates: query embedding → vector search → re-rank → context build
// =====================================================
import { getEmbedding, scoreEligibility } from "@/lib/gemini";
import { similaritySearch } from "./embeddings";
import { fetchLiveSchemeData } from "@/lib/apis/myscheme";
import type { Scheme, SchemeMatch, UserProfile } from "@/types";

/**
 * Main retrieval function — takes user query + profile → returns ranked scheme matches
 */
export async function retrieveRelevantSchemes(
  query: string,
  userProfile: Partial<UserProfile> = {},
): Promise<SchemeMatch[]> {
  // Step 1: Enrich the query with user profile context for better embedding
  const enrichedQuery = buildEnrichedQuery(query, userProfile);
  
  // Step 2: Get query embedding
  const queryEmbedding = await getEmbedding(enrichedQuery);
  
  // Step 3: Vector similarity search
  const candidateSchemes = await similaritySearch(
    queryEmbedding,
    1000, // Retrieve extra, then re-rank
    {
      state: userProfile.state,
      is_active: true,
    }
  );

  if (candidateSchemes.length === 0) return [];

  // Step 4: Fetch live data for top candidates (check if still active, get deadlines)
  const liveDataMap = await fetchLiveDataForSchemes(
    candidateSchemes.slice(0, 5).map((s) => s.name)
  );

  // Step 5: Score eligibility for top candidates using Gemini
  const scoredMatches = await scoreSchemeMatches(
    candidateSchemes,
    userProfile,
    liveDataMap,
    query
  );

  // Step 6: Sort by (eligibility_score * 0.6 + similarity_score * 0.4) — hybrid ranking
  scoredMatches.sort((a, b) => {
    const scoreA = a.eligibility_score * 0.6 + a.similarity_score * 0.4;
    const scoreB = b.eligibility_score * 0.6 + b.similarity_score * 0.4;
    return scoreB - scoreA;
  });

  return scoredMatches
    .filter((m) => m.eligibility_score > 10)
    .sort((a, b) => {
      const scoreA = a.eligibility_score * 0.6 + a.similarity_score * 0.4;
      const scoreB = b.eligibility_score * 0.6 + b.similarity_score * 0.4;
      return scoreB - scoreA;
    });
}

/**
 * Build enriched query that includes user context for better matching
 */
function buildEnrichedQuery(query: string, profile: Partial<UserProfile>): string {
  const contextParts: string[] = [query];

  if (profile.occupation)       contextParts.push(profile.occupation);
  if (profile.state)            contextParts.push(profile.state);
  if (profile.caste_category)   contextParts.push(profile.caste_category);
  if (profile.annual_income)    contextParts.push(`income ${profile.annual_income}`);
  if (profile.age)              contextParts.push(`age ${profile.age}`);
  if (profile.gender)           contextParts.push(profile.gender);
  if (profile.has_disability)   contextParts.push("disability");
  if (profile.land_holding_acres) contextParts.push(`farmer ${profile.land_holding_acres} acres`);

  return contextParts.join(" ");
}

/**
 * Score each scheme against user profile using Gemini
 * Runs in parallel for speed
 */
async function scoreSchemeMatches(
  schemes: Scheme[],
  userProfile: Partial<UserProfile>,
  liveData: Record<string, Record<string, unknown>>,
  query: string = ""
): Promise<SchemeMatch[]> {
  const userProfileText = formatUserProfileForLLM(userProfile);
  const results: SchemeMatch[] = [];

  for (let index = 0; index < schemes.length; index++) {
    const scheme = schemes[index];
    const schemeContext = buildSchemeContext(scheme, liveData[scheme.name]);

    let eligibilityData = {
      score: calculateHeuristicScore(scheme, userProfile, query),
      reasoning: "",
      matched: [] as string[],
      missing: [] as string[],
      gap_steps: [] as string[],
    };

    // Only call Gemini for FIRST scheme to stay within quota
    // Only call Gemini for FIRST scheme to stay within quota
    if (index === 0) {
      try {
        const geminiScore = await scoreEligibility(schemeContext, userProfileText);
        eligibilityData = geminiScore;
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (err: unknown) {
        const errMsg = (err as Error).message || "";
        if (errMsg.includes("429")) {
          // Quota hit — use heuristic score, no more Gemini calls
          console.log("Quota hit for scoring — using heuristic scores");
        }
      }
    }

    results.push({
      scheme,
      eligibility_score: eligibilityData.score,
      eligibility_reasoning: eligibilityData.reasoning,
      similarity_score: (scheme as Scheme & { similarity?: number }).similarity || 0.7,
      matched_criteria: eligibilityData.matched,
      missing_criteria: eligibilityData.missing,
      gap_analysis: {
        is_eligible: eligibilityData.score >= 60,
        gaps: eligibilityData.missing.map((m) => ({
          criterion: m,
          user_value: "Not provided",
          required_value: "Required",
          description: m,
        })),
        fix_steps: eligibilityData.gap_steps.map((s, i) => ({
          step_number: i + 1,
          action: s,
          where: "Nearest government office or online portal",
          documents_needed: [],
          estimated_time: "1-2 weeks",
        })),
      },
    });
  }

  return results;
}

/**
 * Heuristic eligibility scoring (no LLM call — fast)
 */
function calculateHeuristicScore(
  scheme: Scheme,
  profile: Partial<UserProfile>,
  rawQuery: string = ""
): number {
  let score = 50;
  const criteria = scheme.eligibility_criteria;
  const query = rawQuery.toLowerCase();
  const category = scheme.category;

  // ── Income check ──
  if (criteria.income_limit && profile.annual_income) {
    if (profile.annual_income <= criteria.income_limit) score += 20;
    else score -= 25;
  }

  // ── Age check ──
  if (criteria.min_age && profile.age && profile.age < criteria.min_age) score -= 20;
  if (criteria.max_age && profile.age && profile.age > criteria.max_age) score -= 20;

  // ── Gender check ──
  if (criteria.gender && criteria.gender !== "all" && profile.gender) {
    if (criteria.gender === profile.gender) score += 15;
    else score -= 35;
  }

  // ── Caste check ──
  if (criteria.caste?.length && profile.caste_category) {
    if (criteria.caste.includes(profile.caste_category)) score += 20;
    else score -= 15;
  }

  // ── Occupation check ──
  if (criteria.occupation?.length && profile.occupation) {
    if (criteria.occupation.some(o =>
      profile.occupation!.toLowerCase().includes(o.toLowerCase())
    )) score += 20;
    else score -= 10;
  }

  // ── Disability check ──
  const criteriaAny = criteria as Record<string, unknown>;
  if (criteriaAny.has_disability && !profile.has_disability) score -= 40;
  if (criteriaAny.has_disability && profile.has_disability) score += 30;

  // ── Keyword matching from raw query ──
  const keywordMap: Record<string, string[]> = {
    agriculture:         ["farmer", "kisan", "crop", "kheti", "agriculture", "fasal", "zameen"],
    education:           ["student", "study", "college", "education", "scholarship", "engineering", "padhai"],
    scholarship:         ["student", "scholarship", "marks", "percent", "sc", "st", "obc"],
    health:              ["health", "hospital", "treatment", "insurance", "medical", "bimar"],
    housing:             ["house", "ghar", "home", "makaan", "construction"],
    employment:          ["job", "work", "employment", "rozgar", "labour", "majdoor"],
    women_welfare:       ["woman", "women", "mahila", "mother", "pregnant", "maternity"],
    senior_citizen:      ["old", "senior", "elderly", "pension", "budha", "age 60", "age 65", "age 70"],
    startup:             ["startup", "business", "entrepreneur", "company"],
    skill_development:   ["skill", "training", "certificate", "course", "unemployed"],
    financial_inclusion: ["bank", "account", "insurance", "pension", "loan"],
    disability:          ["disable", "divyang", "handicap", "specially abled"],
    rural_development:   ["village", "rural", "gram", "panchayat"],
    tribal_welfare:      ["tribal", "tribe", "st", "forest", "adivasi"],
    minority_welfare:    ["minority", "muslim", "christian", "sikh"],
  };

  const keywords = keywordMap[category] || [];
  const matchedKeywords = keywords.filter(k => query.includes(k));

  if (matchedKeywords.length > 0) {
    score += Math.min(matchedKeywords.length * 10, 25);
  } else if (keywords.length > 0) {
    score -= 15;
  }

  // ── Caste keywords in query ──
  if (criteria.caste?.includes("SC") && (query.includes("sc") || query.includes("scheduled caste"))) score += 15;
  if (criteria.caste?.includes("ST") && (query.includes("st") || query.includes("scheduled tribe"))) score += 15;
  if (criteria.caste?.includes("OBC") && query.includes("obc")) score += 15;

  // ── Disability in query ──
  if (category === "disability" && !query.includes("disab") && !query.includes("divyang")) score -= 30;

  return Math.max(5, Math.min(95, score));
}

/**
 * Build a rich scheme context string for LLM
 */
function buildSchemeContext(scheme: Scheme, liveData?: Record<string, unknown>): string {
  return `
Name: ${scheme.name}
Ministry: ${scheme.ministry}
Category: ${scheme.category}
Description: ${scheme.description}
Benefits: ${scheme.benefits.join("; ")}
Eligibility:
  - Age: ${scheme.eligibility_criteria.min_age || "Any"} to ${scheme.eligibility_criteria.max_age || "Any"}
  - Gender: ${scheme.eligibility_criteria.gender || "All"}
  - Income limit: ${scheme.eligibility_criteria.income_limit ? `Rs ${scheme.eligibility_criteria.income_limit}/year` : "No limit"}
  - Caste: ${scheme.eligibility_criteria.caste?.join(", ") || "All"}
  - Occupation: ${scheme.eligibility_criteria.occupation?.join(", ") || "Any"}
  - State: ${scheme.state || "All India"}
  - Custom rules: ${scheme.eligibility_criteria.custom_rules?.join("; ") || "None"}
Documents Required: ${scheme.documents_required.join(", ")}
${liveData ? `Live Status: ${JSON.stringify(liveData)}` : ""}
`.trim();
}

/**
 * Format user profile as readable text for LLM
 */
function formatUserProfileForLLM(profile: Partial<UserProfile>): string {
  if (!profile || Object.keys(profile).length === 0) {
    return "Profile not provided";
  }
  const parts: string[] = [];
  if (profile.age)              parts.push(`Age: ${profile.age} years`);
  if (profile.gender)           parts.push(`Gender: ${profile.gender}`);
  if (profile.state)            parts.push(`State: ${profile.state}`);
  if (profile.district)         parts.push(`District: ${profile.district}`);
  if (profile.occupation)       parts.push(`Occupation: ${profile.occupation}`);
  if (profile.annual_income)    parts.push(`Annual Income: Rs ${profile.annual_income}`);
  if (profile.caste_category)   parts.push(`Caste: ${profile.caste_category}`);
  if (profile.land_holding_acres) parts.push(`Land: ${profile.land_holding_acres} acres`);
  if (profile.education_level)  parts.push(`Education: ${profile.education_level}`);
  if (profile.has_disability)   parts.push("Has disability: Yes");
  if (profile.bank_account)     parts.push("Has bank account: Yes");
  return parts.join("; ") || "Limited profile information";
}

/**
 * Fetch live data for multiple schemes in parallel
 */
async function fetchLiveDataForSchemes(
  schemeNames: string[]
): Promise<Record<string, Record<string, unknown>>> {
  const results: Record<string, Record<string, unknown>> = {};
  
  try {
    const liveDataPromises = schemeNames.slice(0, 3).map(async (name) => {
      try {
        const data = await fetchLiveSchemeData(name);
        results[name] = data;
      } catch {
        // Live data is optional — don't fail if API is down
      }
    });
    await Promise.allSettled(liveDataPromises);
  } catch (err: unknown) {
    const errMsg = (err as Error).message || "";
    if (errMsg.includes("429")) {
      console.log("Quota hit — using heuristic scores");
    }
  }
  
  return results;
}

/**
 * Build formatted context string for the LLM system prompt
 */
export function buildRAGContext(schemes: SchemeMatch[]): string {
  if (schemes.length === 0) return "No specific schemes found in the knowledge base.";
  
  return schemes
    .slice(0, 5)
    .map((match, i) => `
SCHEME ${i + 1}: ${match.scheme.name} (Eligibility: ${match.eligibility_score}%)
${match.scheme.description}
Benefits: ${match.scheme.benefits.slice(0, 3).join(", ")}
Documents: ${match.scheme.documents_required.slice(0, 3).join(", ")}
Apply: ${match.scheme.application_link || "Visit nearest CSC/government office"}
${match.missing_criteria.length ? `Note: ${match.missing_criteria.join(", ")}` : ""}
`.trim())
    .join("\n\n---\n\n");
}
