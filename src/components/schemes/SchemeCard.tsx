"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink, ChevronDown, ChevronUp, FileText,
  Phone, Calendar, CheckCircle, XCircle, AlertCircle,
  Bookmark, BookmarkCheck,
} from "lucide-react";
import {
  cn, getScoreColor, getScoreBg, getScoreLabel,
  CATEGORY_LABELS, CATEGORY_COLORS, formatINR, truncate,
} from "@/lib/utils";
import type { SchemeMatch } from "@/types";

interface SchemeCardProps {
  match: SchemeMatch;
  compact?: boolean;
  showScore?: boolean;
}

export function SchemeCard({ match, compact = false, showScore = true }: SchemeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(false);
  const { scheme, eligibility_score, eligibility_reasoning, matched_criteria, missing_criteria, gap_analysis } = match;

  const categoryLabel = CATEGORY_LABELS[scheme.category] || scheme.category;
  const categoryColor = CATEGORY_COLORS[scheme.category] || "bg-gray-500/20 text-gray-300 border-gray-500/30";

  const scoreColor = getScoreColor(eligibility_score);
  const scoreBg    = getScoreBg(eligibility_score);
  const scoreLabel = getScoreLabel(eligibility_score);

  const ScoreIcon = eligibility_score >= 60
    ? CheckCircle
    : eligibility_score >= 40
    ? AlertCircle
    : XCircle;

  return (
    <motion.div
      layout
      className={cn(
        "glass rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/15",
        expanded && "border-saffron-400/20"
      )}
    >
      {/* Card header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          {/* Category badge */}
          <span className={cn("badge text-xs shrink-0", categoryColor)}>
            {categoryLabel}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {/* Save button */}
            <button
              onClick={() => setSaved(!saved)}
              className="text-white/30 hover:text-saffron-400 transition-colors"
              title={saved ? "Saved" : "Save scheme"}
            >
              {saved ? <BookmarkCheck size={16} className="text-saffron-400" /> : <Bookmark size={16} />}
            </button>

            {/* State badge */}
            {scheme.state && (
              <span className="text-xs text-white/30 bg-white/5 rounded-full px-2 py-0.5">
                {scheme.state}
              </span>
            )}
          </div>
        </div>

        {/* Scheme name */}
        <h3 className="font-bold text-white text-sm leading-snug mb-1">
          {scheme.name}
        </h3>
        {scheme.name_hindi && (
          <p className="text-white/40 text-xs font-hindi mb-2">{scheme.name_hindi}</p>
        )}
        <p className="text-white/50 text-xs">{scheme.ministry}</p>

        {/* Description */}
        <p className="text-white/60 text-sm mt-3 leading-relaxed">
          {compact ? truncate(scheme.description, 100) : truncate(scheme.description, 180)}
        </p>

        {/* Eligibility score */}
        {showScore && eligibility_score > 0 && (
          <div className={cn("flex items-center gap-3 mt-4 rounded-xl px-3 py-2 border", scoreBg)}>
            <ScoreIcon size={16} className={scoreColor} />
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className={cn("text-xs font-semibold", scoreColor)}>{scoreLabel}</span>
                <span className={cn("text-sm font-bold", scoreColor)}>{eligibility_score}%</span>
              </div>
              <div className="score-bar">
                <motion.div
                  className={cn("score-fill", eligibility_score >= 80 ? "bg-green-500" : eligibility_score >= 60 ? "bg-yellow-500" : eligibility_score >= 40 ? "bg-orange-500" : "bg-red-500")}
                  initial={{ width: 0 }}
                  animate={{ width: `${eligibility_score}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Funding amount pill */}
        {scheme.funding_amount && (
          <div className="mt-3 inline-flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1">
            <span className="text-green-400 text-xs font-semibold">{scheme.funding_amount}</span>
          </div>
        )}
      </div>

      {/* Compact actions */}
      {compact ? (
        <div className="px-5 pb-4 flex gap-2">
          {scheme.application_link && (
  <button
    onClick={() => window.open(scheme.application_link!, '_blank', 'noopener,noreferrer')}
    className="btn-primary text-xs py-2 px-3 flex items-center gap-1"
  >
    Apply <ExternalLink size={11} />
  </button>
)}
          <button
            onClick={() => setExpanded(!expanded)}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1"
          >
            Details {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
        </div>
      ) : (
        <div className="px-5 pb-4 flex gap-2">
          {scheme.application_link && (
  <button
    onClick={() => window.open(scheme.application_link!, '_blank', 'noopener,noreferrer')}
    className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
  >
    Apply Now <ExternalLink size={12} />
  </button>
)}
          <button
            onClick={() => setExpanded(!expanded)}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1"
          >
            {expanded ? "Less" : "Details"} {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
        </div>
      )}

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/5"
          >
            <div className="p-5 space-y-5">

              {/* Eligibility reasoning */}
              {eligibility_reasoning && (
                <div>
                  <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Eligibility Analysis</h4>
                  <p className="text-white/70 text-sm leading-relaxed">{eligibility_reasoning}</p>
                </div>
              )}

              {/* Matched criteria */}
              {matched_criteria.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-green-400/70 uppercase tracking-wider mb-2">✅ You Meet</h4>
                  <ul className="space-y-1">
                    {matched_criteria.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-green-300/80">
                        <CheckCircle size={13} className="text-green-500 mt-0.5 shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Missing criteria */}
              {missing_criteria.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-orange-400/70 uppercase tracking-wider mb-2">⚠️ You Need</h4>
                  <ul className="space-y-1">
                    {missing_criteria.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-orange-300/80">
                        <AlertCircle size={13} className="text-orange-500 mt-0.5 shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Gap analysis fix steps */}
              {gap_analysis && gap_analysis.fix_steps.length > 0 && !gap_analysis.is_eligible && (
                <div className="bg-blue-500/5 border border-blue-500/15 rounded-xl p-4">
                  <h4 className="text-xs font-semibold text-blue-400/80 uppercase tracking-wider mb-3">
                    🔧 How to Become Eligible
                  </h4>
                  <ol className="space-y-2">
                    {gap_analysis.fix_steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm">
                        <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {step.step_number}
                        </span>
                        <span className="text-white/60">{step.action}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Documents required */}
              {scheme.documents_required.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileText size={12} /> Documents Required
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {scheme.documents_required.map((doc, i) => (
                      <span key={i} className="badge bg-white/5 border-white/10 text-white/60 text-xs">
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Benefits */}
              {scheme.benefits.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Benefits</h4>
                  <ul className="space-y-1">
                    {scheme.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-white/60">
                        <span className="text-saffron-400 mt-1">•</span> {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Meta: helpline, deadline */}
              <div className="flex flex-wrap gap-4 text-xs text-white/40 pt-2 border-t border-white/5">
                {scheme.helpline && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={11} className="text-green-400" />
                    <a href={`tel:${scheme.helpline}`} className="hover:text-white transition-colors">
                      {scheme.helpline}
                    </a>
                  </span>
                )}
                {scheme.deadline && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={11} className="text-yellow-400" />
                    Deadline: {scheme.deadline}
                  </span>
                )}
                {scheme.source_url && (
                  <a
                    href={scheme.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <ExternalLink size={11} /> Official Source
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
