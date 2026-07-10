import { formatINR, isValidEmail, parseEmailList, formatIndianNumber } from "@/lib/utils";
import { computeTotals } from "@/lib/ai/totals";
import type { ClassifiedRequest } from "@/types";

describe("INR formatting", () => {
  it("formats rupees with Indian grouping and ₹ symbol", () => {
    expect(formatINR(1284000)).toContain("₹");
    expect(formatINR(1284000)).toContain("12,84,000");
  });

  it("formats plain numbers with Indian grouping", () => {
    expect(formatIndianNumber(1284000)).toBe("12,84,000");
  });
});

describe("email helpers", () => {
  it("validates emails", () => {
    expect(isValidEmail("a@b.com")).toBe(true);
    expect(isValidEmail("nope")).toBe(false);
  });

  it("parses lists", () => {
    expect(parseEmailList("a@b.com, c@d.com; e@f.com")).toHaveLength(3);
  });
});

describe("computeTotals", () => {
  it("sums only out-of-scope revenue", () => {
    const requests: ClassifiedRequest[] = [
      {
        id: "1",
        text: "x",
        source: "email",
        scope: "out_of_scope",
        severity: "high",
        reasoning: "r",
        estimatedHours: 10,
        hourlyRate: 6000,
        estimatedRevenue: 60000,
        confidence: 90,
      },
      {
        id: "2",
        text: "y",
        source: "email",
        scope: "in_scope",
        severity: "low",
        reasoning: "r",
        estimatedHours: 2,
        hourlyRate: 6000,
        estimatedRevenue: 12000,
        confidence: 80,
      },
    ];
    const totals = computeTotals(requests);
    expect(totals.recoverableRevenue).toBe(60000);
    expect(totals.outOfScopeCount).toBe(1);
    expect(totals.inScopeCount).toBe(1);
    expect(totals.averageConfidence).toBe(85);
  });
});
