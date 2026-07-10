"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = "primary",
  delay = 0,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  sub?: string;
  accent?: "primary" | "secondary" | "accent" | "danger";
  delay?: number;
}) {
  const accents = {
    primary: "bg-brand-primary/10 text-brand-primary dark:bg-brand-accent/10 dark:text-brand-accent",
    secondary: "bg-brand-secondary/10 text-brand-secondary",
    accent: "bg-brand-accent/20 text-brand-secondary",
    danger: "bg-scope-out/10 text-scope-out",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card-surface p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-brand-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold text-brand-text dark:text-[#e7ece9]">{value}</p>
          {sub && <p className="mt-1 text-xs text-brand-muted">{sub}</p>}
        </div>
        <div className={cn("grid h-10 w-10 place-items-center rounded-xl", accents[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
