"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Filter, ArrowLeft, Grid, List, X } from "lucide-react";
import { motion } from "framer-motion";
import { SchemeCard } from "@/components/schemes/SchemeCard";
import type { Scheme, SchemeCategory } from "@/types";
import { CATEGORY_LABELS } from "@/lib/utils";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry", "Chandigarh",
];

const CATEGORIES = Object.entries(CATEGORY_LABELS || {}) as [SchemeCategory, string][];
export default function SchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [state, setState] = useState<string>("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "12", page: String(page) });
      if (search)   params.set("q", search);
      if (category) params.set("category", category);
      if (state)    params.set("state", state);

      const res = await fetch(`/api/schemes?${params}`);
      const data = await res.json();
      setSchemes(data.schemes || []);
      setTotal(data.total || 0);
    } catch {
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, state, page]);

  useEffect(() => {
    const t = setTimeout(fetchSchemes, 400);
    return () => clearTimeout(t);
  }, [fetchSchemes]);

  const clearFilters = () => {
    setSearch(""); setCategory(""); setState(""); setPage(1);
  };

  const hasFilters = search || category || state;

  return (
    <div className="min-h-screen bg-bharat-navy">
      <div className="india-stripe" />

      {/* Header */}
      <header className="glass border-b border-white/5 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
        <Link href="/chat" className="btn-ghost p-2 rounded-lg"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="font-display text-xl text-gradient-saffron">All Government Schemes</h1>
            <p className="text-white/40 text-xs">{total} schemes available</p>
          </div>
          <div className="ml-auto flex gap-2">
            <Link href="/chat" className="btn-primary text-sm py-2 px-4">Find My Schemes →</Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search & Filters */}
        <div className="glass rounded-2xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search schemes in Hindi or English..."
                className="input-field pl-9 text-sm"
              />
            </div>

            {/* Category */}
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="input-field text-sm sm:w-48 bg-bharat-mid"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>

            {/* State */}
            <select
              value={state}
              onChange={(e) => { setState(e.target.value); setPage(1); }}
              className="input-field text-sm sm:w-48 bg-bharat-mid"
            >
              <option value="">All States</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {/* View toggle */}
            <div className="flex gap-1 glass rounded-xl p-1">
              <button onClick={() => setView("grid")}
                className={`p-2 rounded-lg transition-colors ${view === "grid" ? "bg-saffron-400/20 text-saffron-400" : "text-white/40 hover:text-white"}`}>
                <Grid size={16} />
              </button>
              <button onClick={() => setView("list")}
                className={`p-2 rounded-lg transition-colors ${view === "list" ? "bg-saffron-400/20 text-saffron-400" : "text-white/40 hover:text-white"}`}>
                <List size={16} />
              </button>
            </div>
          </div>

          {hasFilters && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-white/40 text-xs">Active filters:</span>
              {search && <FilterBadge label={`"${search}"`} onRemove={() => setSearch("")} />}
              {category && <FilterBadge label={CATEGORY_LABELS[category as SchemeCategory]} onRemove={() => setCategory("")} />}
              {state && <FilterBadge label={state} onRemove={() => setState("")} />}
              <button onClick={clearFilters} className="text-xs text-white/30 hover:text-white ml-2 transition-colors">Clear all</button>
            </div>
          )}
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          <button
            onClick={() => setCategory("")}
            className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-all ${!category ? "bg-saffron-400/20 border-saffron-400/40 text-saffron-300" : "border-white/10 text-white/50 hover:border-white/20"}`}
          >
            All
          </button>
          {CATEGORIES.slice(0, 10).map(([val, label]) => (
            <button
              key={val}
              onClick={() => { setCategory(val); setPage(1); }}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-all ${category === val ? "bg-saffron-400/20 border-saffron-400/40 text-saffron-300" : "border-white/10 text-white/50 hover:border-white/20"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Schemes Grid */}
        {loading ? (
          <div className={`grid gap-4 ${view === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl p-6 h-48 shimmer" />
            ))}
          </div>
        ) : schemes.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="font-bold text-lg mb-2">No schemes found</h3>
            <p className="text-white/40 mb-6">Try different filters or search terms</p>
            <button onClick={clearFilters} className="btn-secondary text-sm">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className={`grid gap-4 ${view === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
              {schemes.map((scheme, i) => (
                <motion.div
                  key={scheme.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <SchemeCard
                    match={{
                      scheme,
                      eligibility_score: 0,
                      eligibility_reasoning: "",
                      similarity_score: 0,
                      matched_criteria: [],
                      missing_criteria: [],
                    }}
                    showScore={false}
                  />
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {total > 12 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary text-sm py-2 px-4 disabled:opacity-40"
                >
                  ← Previous
                </button>
                <span className="glass rounded-xl px-4 py-2 text-sm text-white/60">
                  Page {page} of {Math.ceil(total / 12)}
                </span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= Math.ceil(total / 12)}
                  className="btn-secondary text-sm py-2 px-4 disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function FilterBadge({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs bg-saffron-400/10 border border-saffron-400/20 text-saffron-300 rounded-full px-2.5 py-1">
      {label}
      <button onClick={onRemove} className="hover:text-white ml-0.5"><X size={10} /></button>
    </span>
  );
}
