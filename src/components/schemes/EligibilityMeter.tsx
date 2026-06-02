"use client";
import { motion } from "framer-motion";
import { cn, getScoreColor, getScoreLabel } from "@/lib/utils";

interface EligibilityMeterProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function EligibilityMeter({ score, size = "md", showLabel = true }: EligibilityMeterProps) {
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  // Circular arc progress
  const radius = size === "sm" ? 20 : size === "lg" ? 40 : 30;
  const stroke = size === "sm" ? 3 : 4;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const strokeColor =
    score >= 80 ? "#22c55e" :
    score >= 60 ? "#eab308" :
    score >= 40 ? "#f97316" :
    "#ef4444";

  const svgSize = (radius + stroke) * 2 + 4;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center">
        <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
          {/* Background circle */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
          />
          {/* Progress arc */}
          <motion.circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            transform={`rotate(-90 ${svgSize / 2} ${svgSize / 2})`}
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("font-bold", color, size === "sm" ? "text-xs" : size === "lg" ? "text-xl" : "text-sm")}>
            {score}%
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={cn("text-xs font-medium", color)}>{label}</span>
      )}
    </div>
  );
}
