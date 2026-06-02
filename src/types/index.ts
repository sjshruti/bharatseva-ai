// =====================================================
// BharatSeva AI — Global Type Definitions
// =====================================================

// ---------- Scheme Types ----------
export interface Scheme {
  id: string;
  name: string;
  name_hindi?: string;
  ministry: string;
  category: SchemeCategory;
  subcategory?: string;
  description: string;
  description_hindi?: string;
  eligibility_criteria: EligibilityCriteria;
  benefits: string[];
  documents_required: string[];
  application_link?: string;
  helpline?: string;
  deadline?: string;
  is_active: boolean;
  state?: string; // null = central scheme
  created_at: string;
  updated_at: string;
  embedding?: number[]; // pgvector
  tags: string[];
  funding_amount?: string;
  source_url?: string;
}

export type SchemeCategory =
  | "agriculture"
  | "education"
  | "health"
  | "housing"
  | "employment"
  | "women_welfare"
  | "minority_welfare"
  | "disability"
  | "senior_citizen"
  | "startup"
  | "skill_development"
  | "financial_inclusion"
  | "rural_development"
  | "tribal_welfare"
  | "scholarship"
  | "other";

export interface EligibilityCriteria {
  min_age?: number;
  max_age?: number;
  gender?: "male" | "female" | "all";
  caste?: string[];           // ["SC", "ST", "OBC", "General"]
  income_limit?: number;       // annual income in INR
  land_holding?: number;       // in acres
  occupation?: string[];
  state?: string[];            // null = all states
  education?: string;
  marital_status?: string;
  custom_rules?: string[];     // plain text rules
}

// ---------- Scheme Match (RAG output) ----------
export interface SchemeMatch {
  scheme: Scheme;
  eligibility_score: number;     // 0–100
  eligibility_reasoning: string;
  gap_analysis?: GapAnalysis;
  similarity_score: number;      // cosine similarity from pgvector
  matched_criteria: string[];
  missing_criteria: string[];
}

export interface GapAnalysis {
  is_eligible: boolean;
  gaps: Gap[];
  fix_steps: FixStep[];
}

export interface Gap {
  criterion: string;
  user_value: string;
  required_value: string;
  description: string;
}

export interface FixStep {
  step_number: number;
  action: string;
  where: string;
  documents_needed: string[];
  estimated_time: string;
}

// ---------- User Profile ----------
export interface UserProfile {
  id: string;
  user_id: string;
  name?: string;
  age?: number;
  gender?: "male" | "female" | "other";
  state?: string;
  district?: string;
  occupation?: string;
  annual_income?: number;
  caste_category?: string;
  land_holding_acres?: number;
  education_level?: string;
  marital_status?: string;
  has_disability?: boolean;
  bank_account?: boolean;
  aadhaar_linked?: boolean;
  preferred_language?: "en" | "hi";
  saved_schemes?: string[];
  created_at: string;
  updated_at: string;
}

// ---------- Chat Types ----------
export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  schemes?: SchemeMatch[];     // assistant messages may include schemes
  timestamp: string;
  language?: "en" | "hi";
}

export interface ChatSession {
  id: string;
  user_id: string;
  messages: ChatMessage[];
  user_context?: Partial<UserProfile>;
  created_at: string;
}

// ---------- API Request/Response Types ----------
export interface ChatRequest {
  message: string;
  session_id?: string;
  user_profile?: Partial<UserProfile>;
  language?: "en" | "hi";
  history?: { role: "user" | "assistant"; content: string }[];
}

export interface ChatResponse {
  message: string;
  schemes?: SchemeMatch[];
  session_id: string;
  detected_profile?: Partial<UserProfile>;
  language?: "en" | "hi";
}

export interface SchemeSearchRequest {
  query: string;
  filters?: {
    category?: SchemeCategory;
    state?: string;
    is_active?: boolean;
  };
  limit?: number;
}

// ---------- RAG Pipeline Types ----------
export interface RAGContext {
  user_query: string;
  user_profile?: Partial<UserProfile>;
  retrieved_schemes: Scheme[];
  live_data?: Record<string, unknown>;
}

export interface EmbedRequest {
  text: string;
}

export interface EmbedResponse {
  embedding: number[];
}

// ---------- Indian States ----------
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli",
  "Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

export type IndianState = typeof INDIAN_STATES[number];
