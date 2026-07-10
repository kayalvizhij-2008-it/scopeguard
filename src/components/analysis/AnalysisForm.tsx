"use client";

import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/providers";
import type { AIProvider, AnalyzeRequestBody, ProvidersStatus } from "@/types";

const SAMPLE_SOW = `Project: Corporate website redesign for Acme Retail.
Scope: Design and build a responsive 8-page marketing website in English.
Includes: 3 hero banners, standard contact form, CMS for the team, launch support, and responsive bug fixes.
Timeline: 6 weeks. Two rounds of revisions included.`;

const SAMPLE_MESSAGES = `[Email - Client] Can we also get the site in Hindi and Tamil before launch?
[WhatsApp - Client] Quick one — add WhatsApp chat so customers can message us directly.
[Slack - Client] Need 6 more banners for the Diwali sale please, ASAP.
[Email - Client] Also set up analytics and send us a monthly report.
[Slack - Client] The header looks off on my phone, can you fix it?
[Call notes] Client assumed the old blog (120 posts) would carry over to the new CMS.`;

export function AnalysisForm({
  status,
  onResult,
  userId,
}: {
  status: ProvidersStatus | null;
  onResult: (analysis: import("@/types").AnalysisResult) => void;
  userId?: string;
}) {
  const { toast } = useToast();
  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [hourlyRate, setHourlyRate] = useState<string>("");
  const [scopeOfWork, setScopeOfWork] = useState("");
  const [messages, setMessages] = useState("");
  const [provider, setProvider] = useState<AIProvider | "">("");
  const [loading, setLoading] = useState(false);

  const bothProviders = status?.openai && status?.gemini;

  const loadSample = () => {
    setProjectName("Website Redesign");
    setClientName("Acme Retail");
    setScopeOfWork(SAMPLE_SOW);
    setMessages(SAMPLE_MESSAGES);
    toast("Sample data loaded — hit Analyze!", "info");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scopeOfWork.trim() || !messages.trim()) {
      toast("Please provide both the scope of work and client messages.", "error");
      return;
    }
    setLoading(true);
    try {
      const body: AnalyzeRequestBody & { userId?: string } = {
        projectName,
        clientName,
        scopeOfWork,
        messages,
        hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
        provider: provider || undefined,
        userId,
      };
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      onResult(data.analysis);
      toast(`Analysis complete via ${data.analysis.provider.toUpperCase()}.`, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Analysis failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="project"
            label="Project name"
            placeholder="Website Redesign"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
          <Input
            id="client"
            label="Client name"
            placeholder="Acme Retail"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
          />
        </div>

        <Textarea
          id="sow"
          label="Scope of Work (SOW)"
          placeholder="Paste the agreed statement of work…"
          value={scopeOfWork}
          onChange={(e) => setScopeOfWork(e.target.value)}
          rows={6}
        />

        <Textarea
          id="messages"
          label="Client messages"
          hint="Paste emails, Slack threads, WhatsApp messages or call notes."
          placeholder="Paste client communications…"
          value={messages}
          onChange={(e) => setMessages(e.target.value)}
          rows={7}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="rate"
            type="number"
            min={0}
            label={`Hourly rate (₹)`}
            placeholder={String(status?.defaultHourlyRate ?? 6000)}
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
          />
          {bothProviders && (
            <div className="w-full">
              <label htmlFor="provider" className="mb-1.5 block text-sm font-medium text-brand-text dark:text-[#e7ece9]">
                AI provider
              </label>
              <select
                id="provider"
                className="input-base"
                value={provider}
                onChange={(e) => setProvider(e.target.value as AIProvider)}
              >
                <option value="">Auto (with fallback)</option>
                <option value="openai">OpenAI</option>
                <option value="gemini">Google Gemini</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-between">
          <Button type="button" variant="ghost" size="sm" onClick={loadSample}>
            <Wand2 className="h-4 w-4" /> Load sample data
          </Button>
          <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto">
            <Sparkles className="h-4 w-4" /> Analyze scope
          </Button>
        </div>
      </form>
    </Card>
  );
}
