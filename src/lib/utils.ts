// =====================================================
// Utility Functions
// =====================================================
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { SchemeCategory } from "@/types";

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format INR currency */
export function formatINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)} Cr`;
  if (amount >= 100000)   return `₹${(amount / 100000).toFixed(1)} L`;
  if (amount >= 1000)     return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

/** Eligibility score color */
export function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-yellow-400";
  if (score >= 40) return "text-orange-400";
  return "text-red-400";
}

export function getScoreBg(score: number): string {
  if (score >= 80) return "bg-green-500/20 border-green-500/30";
  if (score >= 60) return "bg-yellow-500/20 border-yellow-500/30";
  if (score >= 40) return "bg-orange-500/20 border-orange-500/30";
  return "bg-red-500/20 border-red-500/30";
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return "Highly Eligible";
  if (score >= 60) return "Likely Eligible";
  if (score >= 40) return "Partially Eligible";
  return "Not Eligible";
}

/** Category display helpers */
export const CATEGORY_LABELS: Record<SchemeCategory, string> = {
  agriculture:         "🌾 Agriculture",
  education:           "📚 Education",
  health:              "🏥 Health",
  housing:             "🏠 Housing",
  employment:          "💼 Employment",
  women_welfare:       "👩 Women Welfare",
  minority_welfare:    "🤝 Minority Welfare",
  disability:          "♿ Disability",
  senior_citizen:      "👴 Senior Citizen",
  startup:             "🚀 Startup",
  skill_development:   "🔧 Skill Development",
  financial_inclusion: "💰 Financial Inclusion",
  rural_development:   "🏡 Rural Development",
  tribal_welfare:      "🌿 Tribal Welfare",
  scholarship:         "🎓 Scholarship",
  other:               "📋 Other",
};

export const CATEGORY_COLORS: Record<SchemeCategory, string> = {
  agriculture:         "bg-green-500/20 text-green-300 border-green-500/30",
  education:           "bg-blue-500/20 text-blue-300 border-blue-500/30",
  health:              "bg-red-500/20 text-red-300 border-red-500/30",
  housing:             "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  employment:          "bg-purple-500/20 text-purple-300 border-purple-500/30",
  women_welfare:       "bg-pink-500/20 text-pink-300 border-pink-500/30",
  minority_welfare:    "bg-teal-500/20 text-teal-300 border-teal-500/30",
  disability:          "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  senior_citizen:      "bg-orange-500/20 text-orange-300 border-orange-500/30",
  startup:             "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  skill_development:   "bg-violet-500/20 text-violet-300 border-violet-500/30",
  financial_inclusion: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  rural_development:   "bg-lime-500/20 text-lime-300 border-lime-500/30",
  tribal_welfare:      "bg-amber-500/20 text-amber-300 border-amber-500/30",
  scholarship:         "bg-sky-500/20 text-sky-300 border-sky-500/30",
  other:               "bg-gray-500/20 text-gray-300 border-gray-500/30",
};

/** Detect language from text */
export function detectLanguage(text: string): "hi" | "en" {
  // Check for Devanagari script
  const devanagariPattern = /[\u0900-\u097F]/;
  if (devanagariPattern.test(text)) return "hi";
  
  // Check for common Hindi words in Latin script
  const hindiWords = ["kisan", "mera", "meri", "main", "hoon", "hai", "ka", "ki", "ke", "se", "ko", "nahi", "aur", "ya", "lekin", "zameen", "paisa", "ghar"];
  const lowerText = text.toLowerCase();
  const hindiWordCount = hindiWords.filter(w => lowerText.includes(w)).length;
  
  return hindiWordCount >= 2 ? "hi" : "en";
}

/** Truncate text */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

/** Format date */
export function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/** Generate session ID */
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
