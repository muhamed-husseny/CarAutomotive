import React from "react";

type BadgeVariant = "fitment" | "citrus" | "subtle";

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  fitment: "bg-[#0B0B0D]/88 text-[#FEFEFE] border border-white/15 font-semibold backdrop-blur-xs",
  citrus: "bg-[#FFE529] text-[#0B0B0D] font-bold",
  subtle: "bg-[#141418] text-[#FEFEFE] border border-white/10 font-medium",
};

export function Badge({ variant = "fitment", className = "", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none tracking-tight ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
