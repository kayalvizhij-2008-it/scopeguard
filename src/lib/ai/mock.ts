import type { AnalyzeRequestBody } from "@/types";
import type { AIAnalysis } from "./schema";

/** Deterministic, realistic demo analysis used when no AI key is set or USE_MOCK_AI=true. */
export function buildMockAnalysis(input: AnalyzeRequestBody): AIAnalysis {
  const client = input.clientName?.trim() || "Acme Retail";
  const project = input.projectName?.trim() || "Website Redesign";

  const requests: AIAnalysis["requests"] = [
    {
      text: "Add a multilingual (Hindi + Tamil) version of the entire website",
      source: "email",
      scope: "out_of_scope",
      severity: "critical",
      reasoning:
        "The SOW covers a single English-language site. Full localisation into two languages is a distinct workstream with new content, QA and CMS work.",
      estimatedHours: 40,
      confidence: 94,
      category: "Localization",
      quote: "Can we also get the site in Hindi and Tamil before launch?",
    },
    {
      text: "Integrate a live WhatsApp chat widget with automated replies",
      source: "whatsapp",
      scope: "out_of_scope",
      severity: "high",
      reasoning:
        "The SOW lists a standard contact form only. A WhatsApp Business API integration with automation is additional third-party engineering.",
      estimatedHours: 18,
      confidence: 90,
      category: "Integrations",
      quote: "Quick one — add WhatsApp chat so customers can message us directly.",
    },
    {
      text: "Design 6 extra promotional banners for the Diwali campaign",
      source: "slack",
      scope: "out_of_scope",
      severity: "medium",
      reasoning:
        "The SOW includes 3 hero banners. The 6 additional seasonal banners are net-new design deliverables beyond the agreed count.",
      estimatedHours: 9,
      confidence: 88,
      category: "Design",
      quote: "Need 6 more banners for the Diwali sale please, ASAP.",
    },
    {
      text: "Set up Google Analytics and a monthly performance report",
      source: "email",
      scope: "ambiguous",
      severity: "medium",
      reasoning:
        "Analytics setup could fall under 'launch support', but a recurring monthly report is likely a retainer item — confirm with the client.",
      estimatedHours: 6,
      confidence: 62,
      category: "Analytics",
      quote: "Also set up analytics and send us a monthly report.",
    },
    {
      text: "Fix the header alignment on mobile",
      source: "slack",
      scope: "in_scope",
      severity: "low",
      reasoning:
        "Responsive layout and bug fixes are explicitly covered under the SOW's QA and delivery section.",
      estimatedHours: 2,
      confidence: 96,
      category: "Bug Fix",
      quote: "The header looks off on my phone, can you fix it?",
    },
    {
      text: "Migrate the existing blog with 120 posts into the new CMS",
      source: "call",
      scope: "out_of_scope",
      severity: "high",
      reasoning:
        "The SOW scopes a fresh site build; bulk migration of 120 legacy posts with formatting cleanup is substantial additional effort.",
      estimatedHours: 14,
      confidence: 85,
      category: "Content Migration",
      quote: "We assumed the old blog posts would just carry over.",
    },
  ];

  const recoverable = requests
    .filter((r) => r.scope === "out_of_scope")
    .reduce((sum, r) => sum + r.estimatedHours * (input.hourlyRate ?? 6000), 0);

  const outOfScopeCount = requests.filter((r) => r.scope === "out_of_scope").length;
  const ambiguousCount = requests.filter((r) => r.scope === "ambiguous").length;
  const summary = `Across ${project} for ${client}, ScopeGuard detected ${outOfScopeCount} clearly out-of-scope request${outOfScopeCount === 1 ? "" : "s"} and ${ambiguousCount} ambiguous item${ambiguousCount === 1 ? "" : "s"} to clarify. Recovering the out-of-scope work represents roughly ₹${recoverable.toLocaleString("en-IN")} in billable revenue currently being given away for free.`;

  return {
    requests,
    executiveSummary: summary,
    changeOrderEmail: {
      subject: `Change Order — Additional Scope for ${project}`,
      body: `Dear ${client} Team,

Thank you for the continued collaboration on ${project}. As the work has progressed, a few requests have come up that fall outside our original Statement of Work. We're glad to take them on — this note simply confirms the additional scope and effort so we can keep the project moving smoothly.

Additional (out-of-scope) items:
1. Multilingual (Hindi + Tamil) website — ~40 hours
2. WhatsApp live chat integration with automation — ~18 hours
3. Six additional Diwali promotional banners — ~9 hours
4. Migration of 120 existing blog posts into the new CMS — ~14 hours

Estimated additional investment: ₹${recoverable.toLocaleString("en-IN")} (billed at our standard rate of ₹${(input.hourlyRate ?? 6000).toLocaleString("en-IN")}/hour).

Please reply to approve this change order and we'll schedule the additional work right away. Happy to hop on a quick call if you'd like to discuss.

Warm regards,
The Project Team`,
    },
  };
}
