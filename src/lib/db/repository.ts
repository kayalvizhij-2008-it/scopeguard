import type { AnalysisResult } from "@/types";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase";
import { readAllLocal, saveLocal, deleteLocal } from "./localStore";

const TABLE = "analyses";

/**
 * Persist an analysis. Uses Supabase when configured (even with anon key),
 * otherwise falls back to a local JSON file store.
 */
export async function saveAnalysis(analysis: AnalysisResult, userId?: string): Promise<void> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin.from(TABLE).insert({
      id: analysis.id,
      user_id: userId ?? null,
      project_name: analysis.projectName,
      client_name: analysis.clientName,
      provider: analysis.provider,
      recoverable_revenue: analysis.totals.recoverableRevenue,
      average_confidence: analysis.totals.averageConfidence,
      payload: analysis,
      created_at: analysis.createdAt,
    });
    if (!error) return;
    console.warn("[repository] Supabase insert failed, using local store:", error.message);
  }
  await saveLocal(analysis);
}

export async function listAnalyses(userId?: string): Promise<AnalysisResult[]> {
  const admin = getSupabaseAdmin();
  if (admin) {
    let query = admin.from(TABLE).select("payload").order("created_at", { ascending: false }).limit(200);
    if (userId) {
      query = query.eq("user_id", userId);
    } else {
      query = query.is("user_id", null);
    }
    const { data, error } = await query;
    if (!error && data) {
      return data.map((row) => row.payload as AnalysisResult);
    }
    console.warn("[repository] Supabase list failed, using local store:", error?.message);
  }
  const all = await readAllLocal();
  if (userId) {
    return all.filter((a) => (a as AnalysisResult & { userId?: string }).userId === userId);
  }
  return all;
}

export async function deleteAnalysis(id: string, userId?: string): Promise<void> {
  const admin = getSupabaseAdmin();
  if (admin) {
    let query = admin.from(TABLE).delete().eq("id", id);
    if (userId) query = query.eq("user_id", userId);
    const { error } = await query;
    if (!error) return;
    console.warn("[repository] Supabase delete failed, using local store:", error.message);
  }
  await deleteLocal(id);
}
