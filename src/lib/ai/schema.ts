import { z } from "zod";

export const scopeStatusSchema = z.enum(["in_scope", "out_of_scope", "ambiguous"]);
export const severitySchema = z.enum(["critical", "high", "medium", "low"]);
export const messageSourceSchema = z.enum(["email", "slack", "whatsapp", "call", "other"]);

/** Shape we ask the model to return. Revenue is recomputed server-side from hours * rate. */
export const aiRequestSchema = z.object({
  text: z.string().min(1),
  source: messageSourceSchema.default("other"),
  scope: scopeStatusSchema,
  severity: severitySchema,
  reasoning: z.string().min(1),
  estimatedHours: z.coerce.number().min(0).max(1000),
  confidence: z.coerce.number().min(0).max(100),
  category: z.string().optional().default("General"),
  quote: z.string().optional(),
});

export const aiAnalysisSchema = z.object({
  requests: z.array(aiRequestSchema).default([]),
  executiveSummary: z.string().default(""),
  changeOrderEmail: z
    .object({
      subject: z.string().default("Change Order — Additional Scope"),
      body: z.string().default(""),
    })
    .default({ subject: "Change Order — Additional Scope", body: "" }),
});

export type AIAnalysis = z.infer<typeof aiAnalysisSchema>;
export type AIRequest = z.infer<typeof aiRequestSchema>;

/** Best-effort extraction of a JSON object from a model response that may contain prose/markdown fences. */
export function parseJsonLoose(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1] : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error("Could not parse JSON from model response");
  }
}
