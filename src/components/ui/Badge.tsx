import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "saffron" | "green" | "red" | "blue" | "gray";
  className?: string;
}

const VARIANTS = {
  default: "bg-white/5 border-white/10 text-white/60",
  saffron: "bg-saffron-400/15 border-saffron-400/30 text-saffron-300",
  green:   "bg-green-500/15 border-green-500/30 text-green-300",
  red:     "bg-red-500/15 border-red-500/30 text-red-300",
  blue:    "bg-blue-500/15 border-blue-500/30 text-blue-300",
  gray:    "bg-gray-500/10 border-gray-500/20 text-gray-400",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span className={cn("badge", VARIANTS[variant], className)}>
      {children}
    </span>
  );
}
