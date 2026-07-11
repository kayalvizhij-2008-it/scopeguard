import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts";
import { aiAnalysisSchema, parseJsonLoose, type AIAnalysis } from "./schema";
import type { AnalyzeRequestBody } from "@/types";

const GROQ_API_BASE = "https://api.groq.ai/v1/models";

export async function callGroq(input: AnalyzeRequestBody): Promise<AIAnalysis> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY not configured");

  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  const url = `${GROQ_API_BASE}/${encodeURIComponent(model)}/outputs`;

  const userPrompt = `${SYSTEM_PROMPT}\n${buildUserPrompt(input)}`;

  const body = {
    // Groq API expects an array of inputs or a single input depending on API; using `input` key is a common pattern
    input: userPrompt,
    // specify response format preference if supported
    // Keep temperature low for deterministic outputs
    temperature: 0.2,
    max_output_tokens: 2000,
  } as any;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Groq API request failed: ${res.status} ${res.statusText} - ${text}`);
  }

  const json = await res.json();
  // Attempt to extract the generated text
  // Groq responses vary; try common fields
  let content = "";
  if (typeof json.output === "string") content = json.output;
  else if (Array.isArray(json.output) && json.output.length > 0 && typeof json.output[0].content === "string") content = json.output[0].content;
  else if (json.results && Array.isArray(json.results) && json.results[0]) {
    const r = json.results[0];
    if (typeof r.output === "string") content = r.output;
    else if (r.output?.[0]?.content) content = r.output[0].content;
  } else if (json.generations && Array.isArray(json.generations) && json.generations[0]) {
    content = json.generations[0].text ?? JSON.stringify(json);
  } else {
    content = JSON.stringify(json);
  }

  return aiAnalysisSchema.parse(parseJsonLoose(content));
}
