import { NextResponse } from "next/server";
import { z } from "zod";
import { analyze } from "@/lib/ai/analyze";
import { saveAnalysis } from "@/lib/db/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  projectName: z.string().default("Untitled project"),
  clientName: z.string().default("Client"),
  scopeOfWork: z.string().min(1, "Scope of work is required"),
  messages: z.string().min(1, "Client messages are required"),
  hourlyRate: z.coerce.number().positive().optional(),
  provider: z.enum(["openai", "gemini", "mock"]).optional(),
  userId: z.string().optional(),
  persist: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((i) => i.message).join("; ") },
      { status: 400 }
    );
  }

  try {
    const { userId, persist, ...input } = parsed.data;
    const result = await analyze(input);
    if (persist) {
      try {
        await saveAnalysis(result, userId);
      } catch (err) {
        console.warn("[analyze] persistence failed:", err);
      }
    }
    return NextResponse.json({ analysis: result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
