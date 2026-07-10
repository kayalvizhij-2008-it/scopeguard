import { NextResponse } from "next/server";
import { hasGemini, hasOpenAI, forceMock } from "@/lib/ai/providers";
import { isSmtpConfigured } from "@/lib/email/mailer";
import { isSupabaseConfigured } from "@/lib/db/supabase";
import { DEFAULT_HOURLY_RATE } from "@/lib/ai/totals";
import type { ProvidersStatus } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const status: ProvidersStatus = {
    openai: hasOpenAI() && !forceMock(),
    gemini: hasGemini() && !forceMock(),
    mock: forceMock() || (!hasOpenAI() && !hasGemini()),
    smtp: isSmtpConfigured(),
    supabase: isSupabaseConfigured(),
    defaultHourlyRate: DEFAULT_HOURLY_RATE,
  };
  return NextResponse.json(status);
}
