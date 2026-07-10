"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/app/AppShell";
import { AnalysisForm } from "@/components/analysis/AnalysisForm";
import { ResultsView } from "@/components/analysis/ResultsView";
import { Badge } from "@/components/ui/Badge";
import { useAuthStore } from "@/lib/store/useAuthStore";
import type { AnalysisResult, ProvidersStatus } from "@/types";

export default function AnalyzePage() {
  const user = useAuthStore((s) => s.user);
  const [status, setStatus] = useState<ProvidersStatus | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const providerLabel = status?.mock
    ? "Demo mode"
    : status?.openai && status?.gemini
      ? "OpenAI + Gemini"
      : status?.openai
        ? "OpenAI"
        : status?.gemini
          ? "Gemini"
          : "Demo mode";

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl">
        {!result ? (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-brand-text dark:text-[#e7ece9]">New scope analysis</h1>
                <p className="mt-1 text-sm text-brand-muted">
                  Paste your SOW and client messages to detect out-of-scope work and recover revenue.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="border-brand-primary/20 bg-brand-primary/5 text-brand-primary dark:text-brand-accent">
                  {providerLabel}
                </Badge>
                {status?.smtp && (
                  <Badge className="border-scope-in/20 bg-scope-in/10 text-scope-in">Email ready</Badge>
                )}
              </div>
            </div>
            <AnalysisForm status={status} onResult={setResult} userId={user?.id} />
          </motion.div>
        ) : (
          <ResultsView
            analysis={result}
            smtpConfigured={!!status?.smtp}
            onReset={() => setResult(null)}
          />
        )}
      </div>
    </AppShell>
  );
}
