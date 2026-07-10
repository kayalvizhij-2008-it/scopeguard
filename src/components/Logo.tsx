import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-gradient text-white shadow-glow">
        <ShieldCheck className="h-5 w-5" />
      </span>
      {showText && (
        <span className="text-lg font-bold tracking-tight text-brand-primary dark:text-brand-accent">
          Scope<span className="text-brand-secondary">Guard</span>
        </span>
      )}
    </span>
  );
}
