"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ScopeBadge, SeverityBadge, Badge } from "@/components/ui/Badge";
import { formatINR, cn } from "@/lib/utils";
import type { ClassifiedRequest } from "@/types";

export function RequestsTable({ requests }: { requests: ClassifiedRequest[] }) {
  const [open, setOpen] = useState<string | null>(null);

  if (requests.length === 0) {
    return <p className="py-8 text-center text-sm text-brand-muted">No requests detected.</p>;
  }

  return (
    <div className="divide-y divide-black/5 dark:divide-white/5">
      {requests.map((r) => {
        const isOpen = open === r.id;
        return (
          <div key={r.id} className="py-3">
            <button
              onClick={() => setOpen(isOpen ? null : r.id)}
              className="flex w-full items-start gap-3 text-left"
            >
              <ChevronDown
                className={cn(
                  "mt-1 h-4 w-4 shrink-0 text-brand-muted transition-transform",
                  isOpen && "rotate-180"
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-brand-text dark:text-[#e7ece9]">{r.text}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <ScopeBadge scope={r.scope} />
                  <SeverityBadge severity={r.severity} />
                  {r.category && <Badge>{r.category}</Badge>}
                  <span className="text-xs text-brand-muted">{r.confidence}% confidence</span>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold text-brand-text dark:text-[#e7ece9]">
                  {r.scope === "out_of_scope" ? formatINR(r.estimatedRevenue) : "—"}
                </p>
                <p className="text-xs text-brand-muted">{r.estimatedHours}h</p>
              </div>
            </button>
            {isOpen && (
              <div className="mt-3 ml-7 space-y-2 rounded-xl bg-black/[0.03] p-3 text-sm dark:bg-white/5">
                <p className="text-brand-text dark:text-[#e7ece9]">
                  <span className="font-semibold">Reasoning: </span>
                  {r.reasoning}
                </p>
                <p className="text-brand-muted">
                  {r.estimatedHours}h × {formatINR(r.hourlyRate)}/h ={" "}
                  <span className="font-medium text-brand-text dark:text-[#e7ece9]">
                    {formatINR(r.estimatedRevenue)}
                  </span>
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
