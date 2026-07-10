import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts";
import { aiAnalysisSchema, parseJsonLoose, type AIAnalysis } from "./schema";
import { buildMockAnalysis } from "./mock";
import type { AIProvider, AnalyzeRequestBody } from "@/types";

export function hasOpenAI(): boolean {
  const key = process.env.OPENAI_API_KEY?.trim();
  return !!key && !key.includes("your_") && key.length > 10;
}

export function hasGemini(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return !!key && !key.includes("your_") && key.length > 10;
}

export function forceMock(): boolean {
  return process.env.USE_MOCK_AI?.toLowerCase() === "true";
}

async function callOpenAI(input: AnalyzeRequestBody): Promise<AIAnalysis> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const completion = await client.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(input) },
    ],
  });
  const content = completion.choices[0]?.message?.content ?? "";
  return aiAnalysisSchema.parse(parseJsonLoose(content));
}

async function callGemini(input: AnalyzeRequestBody): Promise<AIAnalysis> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-1.5-flash";
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
  });
  const result = await model.generateContent(buildUserPrompt(input));
  const content = result.response.text();
  return aiAnalysisSchema.parse(parseJsonLoose(content));
}

export interface AnalysisOutcome {
  analysis: AIAnalysis;
  provider: AIProvider;
  fellBack: boolean;
  notice?: string;
}

/**
 * Runs the analysis using the requested provider, automatically falling back to the
 * other provider (and finally mock) if the primary fails or is unavailable.
 */
export async function runAnalysis(
  input: AnalyzeRequestBody,
  requested?: AIProvider
): Promise<AnalysisOutcome> {
  if (forceMock()) {
    return { analysis: buildMockAnalysis(input), provider: "mock", fellBack: false };
  }

  const available: AIProvider[] = [];
  if (hasOpenAI()) available.push("openai");
  if (hasGemini()) available.push("gemini");

  if (available.length === 0) {
    return { analysis: buildMockAnalysis(input), provider: "mock", fellBack: false };
  }

  // Order providers: requested first (if available), then the rest.
  const order: AIProvider[] =
    requested && available.includes(requested)
      ? [requested, ...available.filter((p) => p !== requested)]
      : available;

  let lastError: unknown;
  for (let i = 0; i < order.length; i++) {
    const provider = order[i];
    try {
      const analysis = provider === "openai" ? await callOpenAI(input) : await callGemini(input);
      return {
        analysis,
        provider,
        fellBack: i > 0,
        notice: i > 0 ? `Primary provider failed; used ${provider} as fallback.` : undefined,
      };
    } catch (err) {
      lastError = err;
    }
  }

  // All real providers failed — degrade gracefully to mock so the demo never breaks.
  return {
    analysis: buildMockAnalysis(input),
    provider: "mock",
    fellBack: true,
    notice: `All AI providers failed (${lastError instanceof Error ? lastError.message : "unknown error"}); showing demo results.`,
  };
}
