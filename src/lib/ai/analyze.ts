import { generateId } from "@/lib/utils";
import type { AnalysisResult, AnalyzeRequestBody, ClassifiedRequest } from "@/types";
import { runAnalysis, type AnalysisOutcome } from "./providers";
import { computeTotals, DEFAULT_HOURLY_RATE } from "./totals";

export { computeTotals, DEFAULT_HOURLY_RATE };

export async function analyze(input: AnalyzeRequestBody): Promise<AnalysisResult> {
  const hourlyRate = input.hourlyRate && input.hourlyRate > 0 ? input.hourlyRate : DEFAULT_HOURLY_RATE;
  const outcome: AnalysisOutcome = await runAnalysis({ ...input, hourlyRate }, input.provider);

  const requests: ClassifiedRequest[] = outcome.analysis.requests.map((r) => {
    const estimatedRevenue = Math.round(r.estimatedHours * hourlyRate);
    return {
      id: generateId("req"),
      text: r.text,
      source: r.source,
      scope: r.scope,
      severity: r.severity,
      reasoning: r.reasoning,
      estimatedHours: r.estimatedHours,
      hourlyRate,
      estimatedRevenue,
      confidence: Math.round(r.confidence),
      category: r.category,
    };
  });

  const totals = computeTotals(requests);

  return {
    id: generateId("analysis"),
    createdAt: new Date().toISOString(),
    projectName: input.projectName || "Untitled project",
    clientName: input.clientName || "Client",
    provider: outcome.provider,
    scopeOfWork: input.scopeOfWork,
    rawMessages: input.messages,
    requests,
    totals,
    executiveSummary: outcome.analysis.executiveSummary,
    changeOrderEmail: outcome.analysis.changeOrderEmail,
  };
}
