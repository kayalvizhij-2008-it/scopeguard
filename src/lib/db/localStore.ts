import { promises as fs } from "fs";
import path from "path";
import type { AnalysisResult } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "analyses.json");

async function ensureFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

/** Server-side JSON file store used when Supabase is not configured. */
export async function readAllLocal(): Promise<AnalysisResult[]> {
  await ensureFile();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalysisResult[]) : [];
  } catch {
    return [];
  }
}

export async function saveLocal(analysis: AnalysisResult): Promise<void> {
  const all = await readAllLocal();
  all.unshift(analysis);
  await fs.writeFile(DATA_FILE, JSON.stringify(all.slice(0, 500), null, 2), "utf8");
}

export async function deleteLocal(id: string): Promise<void> {
  const all = await readAllLocal();
  await fs.writeFile(DATA_FILE, JSON.stringify(all.filter((a) => a.id !== id), null, 2), "utf8");
}
