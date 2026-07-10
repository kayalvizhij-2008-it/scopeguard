import type { AnalysisTotals, ClassifiedRequest } from "@/types";

export const DEFAULT_HOURLY_RATE = Number(process.env.DEFAULT_HOURLY_RATE) || 6000;

export function computeTotals(requests: ClassifiedRequest[]): AnalysisTotals {
  const outOfScope = requests.filter((r) => r.scope === "out_of_scope");
  const inScope = requests.filter((r) => r.scope === "in_scope");
  const ambiguous = requests.filter((r) => r.scope === "ambiguous");
  const recoverableRevenue = outOfScope.reduce((sum, r) => sum + r.estimatedRevenue, 0);
  const totalHours = requests.reduce((sum, r) => sum + r.estimatedHours, 0);
  const averageConfidence =
    requests.length === 0
      ? 0
      : Math.round(requests.reduce((sum, r) => sum + r.confidence, 0) / requests.length);

  return {
    totalRequests: requests.length,
    inScopeCount: inScope.length,
    outOfScopeCount: outOfScope.length,
    ambiguousCount: ambiguous.length,
    totalHours,
    recoverableRevenue,
    averageConfidence,
  };
}
