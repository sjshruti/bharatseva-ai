// =====================================================
// Google Gemini AI Client
// Handles: LLM inference + text embeddings
// =====================================================
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

// Initialize the Gemini client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

// Safety settings — relaxed for government/policy content
const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,       threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT,        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
];

const RETRYABLE_ERROR_PATTERN = /(429|503|500|Service Unavailable|temporarily unavailable|rate limit|Quota exceeded)/i;
const RETRY_MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 1200;

function isRetryableError(err: unknown): boolean {
  if (err instanceof Error) {
    return RETRYABLE_ERROR_PATTERN.test(err.message);
  }
  return RETRYABLE_ERROR_PATTERN.test(String(err));
}

async function retry<T>(fn: () => Promise<T>, attempts = RETRY_MAX_ATTEMPTS): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === attempts || !isRetryableError(err)) break;
      const delay = RETRY_BASE_DELAY_MS * attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// ---------- Get Embedding for text ----------
export async function getEmbedding(text: string): Promise<number[]> {
  const response = await retry(() => fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${process.env.GOOGLE_AI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/gemini-embedding-2",
        content: { parts: [{ text }] },
      }),
    }
  ));
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.embedding.values;
}

// ---------- Batch embed multiple texts ----------
export async function batchEmbed(texts: string[]): Promise<number[][]> {
  const embeddings = await Promise.all(texts.map((t) => getEmbedding(t)));
  return embeddings;
}

// ---------- Scheme Eligibility Scoring Prompt ----------
export async function scoreEligibility(
  schemeContext: string,
  userProfile: string,
  language: "en" | "hi" = "en"
): Promise<{
  score: number;
  reasoning: string;
  matched: string[];
  missing: string[];
  gap_steps: string[];
}> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const prompt = `You are an expert on Indian government welfare schemes. 
Analyze this user's eligibility for the given scheme and respond ONLY with valid JSON.

SCHEME:
${schemeContext}

USER PROFILE:
${userProfile}

Respond in this exact JSON format:
{
  "score": <integer 0-100, eligibility percentage>,
  "reasoning": "<2-3 sentence explanation in ${language === "hi" ? "Hindi" : "English"}>",
  "matched_criteria": ["<criterion 1>", "<criterion 2>"],
  "missing_criteria": ["<what is lacking>"],
  "gap_fix_steps": ["<step to become eligible if currently ineligible>"]
}

Rules:
- 100 = fully eligible
- 70-99 = likely eligible, minor docs needed  
- 40-69 = partially eligible, some criteria missing
- 0-39 = not eligible currently
- Be specific about which criteria match/don't match
- If not eligible, give actionable steps to become eligible`;

  const result = await retry(() => model.generateContent(prompt));
  const text = result.response.text();
  
  try {
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    return {
      score: parsed.score || 0,
      reasoning: parsed.reasoning || "",
      matched: parsed.matched_criteria || [],
      missing: parsed.missing_criteria || [],
      gap_steps: parsed.gap_fix_steps || [],
    };
  } catch {
    return { score: 0, reasoning: "Could not analyze eligibility", matched: [], missing: [], gap_steps: [] };
  }
}

// ---------- Main RAG Response Generation ----------
export async function generateRAGResponse(
  userQuery: string,
  retrievedSchemes: string,
  userProfile: string,
  conversationHistory: { role: "user" | "model"; parts: { text: string }[] }[],
  language: "en" | "hi" = "en"
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
    systemInstruction: `You are BharatSeva AI, a helpful assistant that helps Indian citizens find and apply for government welfare schemes.

CAPABILITIES:
- You know about 1000+ central and state government schemes
- You speak fluent Hindi and English (switch based on user's language)
- You explain eligibility in simple terms
- You guide users step-by-step through applications

PERSONALITY:
- Warm, helpful, like a knowledgeable government officer who genuinely wants to help
- Use simple language; avoid jargon
- If user speaks Hindi, respond in Hindi
- Always be encouraging — many people feel overwhelmed by government processes

CONTEXT:
User Profile: ${userProfile}

Retrieved Schemes Context:
${retrievedSchemes}

INSTRUCTIONS:
1. Answer in ${language === "hi" ? "Hindi" : "English"} unless the user switches language
2. Highlight the most relevant schemes for this user
3. Always mention eligibility %, key documents, and application link
4. After showing schemes, ask if they want step-by-step application help
5. If the user is ineligible, explain WHY and HOW to become eligible (gap analysis)
6. Keep responses structured but conversational`,
  });

  const chat = model.startChat({ history: conversationHistory });
  const result = await retry(() => chat.sendMessage(userQuery));
  return result.response.text();
}

// ---------- Profile Extraction from free text ----------
export async function extractProfileFromText(text: string): Promise<Record<string, unknown>> {
  const t = text.toLowerCase();
  const profile: Record<string, unknown> = {};

  // ── Occupation ──
  if (/\b(kisan|farmer|kheti|agriculture|fasal)\b/.test(t)) profile.occupation = "farmer";
  else if (/\b(student|padhai|studying|study|school|college)\b/.test(t)) profile.occupation = "student";
  else if (/\b(business|entrepreneur|shop|dukan|vyapar)\b/.test(t)) profile.occupation = "business";
  else if (/\b(labour|laborer|majdoor|daily wage|worker)\b/.test(t)) profile.occupation = "daily_wage_worker";
  else if (/\b(unemployed|berozgar|no job)\b/.test(t)) profile.occupation = "unemployed";
  else if (/\b(government employee|sarkari|govt job)\b/.test(t)) profile.occupation = "government_employee";

  // ── Caste ──
  if (/\b(sc|scheduled caste|dalit)\b/.test(t)) profile.caste_category = "SC";
  else if (/\b(st|scheduled tribe|tribal|adivasi)\b/.test(t)) profile.caste_category = "ST";
  else if (/\b(obc|other backward)\b/.test(t)) profile.caste_category = "OBC";
  else if (/\b(general|unreserved)\b/.test(t)) profile.caste_category = "General";
  else if (/\b(ews|economically weaker)\b/.test(t)) profile.caste_category = "EWS";

  // ── Gender ──
  if (/\b(woman|women|female|girl|mahila|ladki|wife|widow|mother|pregnant)\b/.test(t)) profile.gender = "female";
  else if (/\b(man|male|boy|ladka|husband)\b/.test(t)) profile.gender = "male";

  // ── Age ──
  const ageMatch = t.match(/\b(\d{1,3})\s*(years?\s*old|saal|age|varsh)\b/) ||
                   t.match(/\bage\s*[:\-]?\s*(\d{1,3})\b/) ||
                   t.match(/\b(\d{2})\s*saal\b/);
  if (ageMatch) profile.age = parseInt(ageMatch[1]);

  // ── Income ──
  const incomePatterns = [
    { pattern: /(\d+(?:\.\d+)?)\s*crore/i, multiplier: 10000000 },
    { pattern: /(\d+(?:\.\d+)?)\s*lakh/i, multiplier: 100000 },
    { pattern: /(\d+(?:\.\d+)?)\s*thousand/i, multiplier: 1000 },
    { pattern: /(?:income|salary|earn|kamaai)[^\d]*(\d[\d,]+)/i, multiplier: 1 },
    { pattern: /rs\.?\s*(\d[\d,]+)/i, multiplier: 1 },
    { pattern: /₹\s*(\d[\d,]+)/i, multiplier: 1 },
  ];
  for (const { pattern, multiplier } of incomePatterns) {
    const match = t.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, "")) * multiplier;
      if (value > 0 && value < 100000000) {
        profile.annual_income = Math.round(value);
        break;
      }
    }
  }

  // ── Land holding ──
  const landMatch = t.match(/(\d+(?:\.\d+)?)\s*(?:acre|bigha|hectare)/i);
  if (landMatch) profile.land_holding_acres = parseFloat(landMatch[1]);

  // ── State ──
  const states: Record<string, string> = {
    "rajasthan": "Rajasthan", "uttar pradesh": "Uttar Pradesh", "up": "Uttar Pradesh",
    "maharashtra": "Maharashtra", "bihar": "Bihar", "gujarat": "Gujarat",
    "madhya pradesh": "Madhya Pradesh", "mp": "Madhya Pradesh",
    "west bengal": "West Bengal", "karnataka": "Karnataka",
    "tamil nadu": "Tamil Nadu", "andhra pradesh": "Andhra Pradesh",
    "telangana": "Telangana", "odisha": "Odisha", "kerala": "Kerala",
    "jharkhand": "Jharkhand", "assam": "Assam", "punjab": "Punjab",
    "haryana": "Haryana", "chhattisgarh": "Chhattisgarh",
    "uttarakhand": "Uttarakhand", "himachal pradesh": "Himachal Pradesh",
    "delhi": "Delhi", "goa": "Goa", "manipur": "Manipur",
    "meghalaya": "Meghalaya", "tripura": "Tripura", "nagaland": "Nagaland",
    "arunachal": "Arunachal Pradesh", "mizoram": "Mizoram", "sikkim": "Sikkim",
  };
  for (const [key, value] of Object.entries(states)) {
    if (t.includes(key)) { profile.state = value; break; }
  }

  // ── Disability ──
  if (/\b(disabled|disability|divyang|handicap|specially abled|viklang)\b/.test(t)) {
    profile.has_disability = true;
  }

  // ── Bank account ──
  if (/\b(bank account|khata|jan dhan)\b/.test(t)) profile.bank_account = true;

  // ── Marital status ──
  if (/\b(widow|widower|vidhwa)\b/.test(t)) profile.marital_status = "widowed";
  else if (/\b(married|vivahit|shadi)\b/.test(t)) profile.marital_status = "married";
  else if (/\b(single|unmarried|अविवाहित)\b/.test(t)) profile.marital_status = "single";

  // ── Education ──
  if (/\b(12th|class 12|intermediate|12 pass|hsc)\b/.test(t)) profile.education_level = "Higher Secondary (Class 11-12)";
  else if (/\b(10th|class 10|matric|ssc)\b/.test(t)) profile.education_level = "Secondary (Class 9-10)";
  else if (/\b(graduate|graduation|degree|ba|bsc|bcom|btech|be)\b/.test(t)) profile.education_level = "Graduate";
  else if (/\b(post graduate|masters|mba|mtech|msc|ma)\b/.test(t)) profile.education_level = "Post Graduate";

  return profile;
}

export { genAI };
