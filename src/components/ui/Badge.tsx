import { cn } from "@/lib/utils";
import type { ScopeStatus, Severity } from "@/types";

export function ScopeBadge({ scope }: { scope: ScopeStatus }) {
  const map: Record<ScopeStatus, { label: string; className: string }> = {
    in_scope: { label: "In Scope", className: "bg-scope-in/10 text-scope-in border-scope-in/20" },
    out_of_scope: {
      label: "Out of Scope",
      className: "bg-scope-out/10 text-scope-out border-scope-out/20",
    },
    ambiguous: {
      label: "Ambiguous",
      className: "bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20",
    },
  };
  const s = map[scope];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        s.className
      )}
    >
      {s.label}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const map: Record<Severity, string> = {
    critical: "bg-severity-critical/10 text-severity-critical border-severity-critical/20",
    high: "bg-severity-high/10 text-severity-high border-severity-high/20",
    medium: "bg-severity-medium/10 text-severity-medium border-severity-medium/20",
    low: "bg-severity-low/10 text-severity-low border-severity-low/20",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        map[severity]
      )}
    >
      {severity}
    </span>
  );
}

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 text-xs font-medium text-brand-muted dark:border-white/10 dark:bg-white/5",
        className
      )}
      {...props}
    />
  );
}
