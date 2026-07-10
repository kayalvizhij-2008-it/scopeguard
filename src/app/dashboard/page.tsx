"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  IndianRupee,
  TrendingUp,
  FolderKanban,
  Gauge,
  Search,
  Plus,
  Trash2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, ScopeBadge } from "@/components/ui/Badge";
import { KpiCard } from "@/components/app/KpiCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { RevenueTrendChart, type TrendPoint } from "@/components/charts/RevenueTrendChart";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { useToast } from "@/components/providers";
import { formatINR, formatDate } from "@/lib/utils";
import type { AnalysisResult } from "@/types";

type ScopeFilter = "all" | "recoverable" | "clean";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { toast } = useToast();
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ScopeFilter>("all");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/history?userId=${encodeURIComponent(user.id)}`)
      .then((r) => r.json())
      .then((d) => setAnalyses(d.analyses ?? []))
      .catch(() => setAnalyses([]))
      .finally(() => setLoading(false));
  }, [user]);

  const totals = useMemo(() => {
    const moneyAtRisk = analyses.reduce((s, a) => s + a.totals.recoverableRevenue, 0);
    const avgConfidence =
      analyses.length === 0
        ? 0
        : Math.round(analyses.reduce((s, a) => s + a.totals.averageConfidence, 0) / analyses.length);
    return {
      moneyAtRisk,
      estimatedRecovery: Math.round(moneyAtRisk * 0.7),
      projects: analyses.length,
      avgConfidence,
    };
  }, [analyses]);

  const trend: TrendPoint[] = useMemo(() => {
    return [...analyses]
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(-8)
      .map((a) => ({
        label: new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        value: a.totals.recoverableRevenue,
      }));
  }, [analyses]);

  const filtered = useMemo(() => {
    return analyses.filter((a) => {
      const matchesQuery =
        !query ||
        a.projectName.toLowerCase().includes(query.toLowerCase()) ||
        a.clientName.toLowerCase().includes(query.toLowerCase());
      const matchesFilter =
        filter === "all" ||
        (filter === "recoverable" && a.totals.recoverableRevenue > 0) ||
        (filter === "clean" && a.totals.recoverableRevenue === 0);
      return matchesQuery && matchesFilter;
    });
  }, [analyses, query, filter]);

  const onDelete = async (id: string) => {
    setAnalyses((prev) => prev.filter((a) => a.id !== id));
    try {
      await fetch(`/api/history?id=${id}&userId=${encodeURIComponent(user?.id ?? "")}`, {
        method: "DELETE",
      });
      toast("Analysis deleted.", "info");
    } catch {
      toast("Failed to delete.", "error");
    }
  };

  return (
    <AppShell requireAuth>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-brand-text dark:text-[#e7ece9]">
              Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>
            <p className="mt-1 text-sm text-brand-muted">Your revenue recovery at a glance.</p>
          </div>
          <Link href="/analyze">
            <Button>
              <Plus className="h-4 w-4" /> New analysis
            </Button>
          </Link>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            icon={IndianRupee}
            label="Money at risk"
            value={<AnimatedCounter value={totals.moneyAtRisk} />}
            accent="danger"
          />
          <KpiCard
            icon={TrendingUp}
            label="Estimated recovery"
            value={<AnimatedCounter value={totals.estimatedRecovery} />}
            accent="primary"
            sub="~70% recovery assumption"
            delay={0.05}
          />
          <KpiCard icon={FolderKanban} label="Projects" value={totals.projects} accent="secondary" delay={0.1} />
          <KpiCard icon={Gauge} label="Avg AI confidence" value={`${totals.avgConfidence}%`} accent="accent" delay={0.15} />
        </div>

        {/* Trend + activity */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardTitle>Revenue trend</CardTitle>
            <div className="mt-4">
              {loading ? <Skeleton className="h-64 w-full" /> : <RevenueTrendChart data={trend} />}
            </div>
          </Card>
          <Card>
            <CardTitle>Recent activity</CardTitle>
            <div className="mt-4 space-y-3">
              {loading ? (
                <>
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </>
              ) : analyses.length === 0 ? (
                <p className="py-6 text-center text-sm text-brand-muted">No activity yet.</p>
              ) : (
                analyses.slice(0, 5).map((a) => (
                  <div key={a.id} className="flex items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-primary/10 text-brand-primary dark:bg-brand-accent/10 dark:text-brand-accent">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-brand-text dark:text-[#e7ece9]">
                        {a.projectName}
                      </p>
                      <p className="text-xs text-brand-muted">{formatDate(a.createdAt)}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-scope-out">
                      {formatINR(a.totals.recoverableRevenue, { compact: true })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* History with search + filters */}
        <Card>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Analysis history</CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects or clients…"
                  aria-label="Search analyses"
                  className="input-base pl-9 sm:w-64"
                />
              </div>
              <select
                value={filter}
                aria-label="Filter analyses"
                onChange={(e) => setFilter(e.target.value as ScopeFilter)}
                className="input-base sm:w-44"
              >
                <option value="all">All projects</option>
                <option value="recoverable">Has recoverable revenue</option>
                <option value="clean">No leakage</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-brand-muted">
                {analyses.length === 0 ? "No analyses yet." : "No results match your filters."}
              </p>
              {analyses.length === 0 && (
                <Link href="/analyze" className="mt-3 inline-block">
                  <Button size="sm">
                    Run your first analysis <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/5">
              {filtered.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
                  className="flex items-center gap-4 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-brand-text dark:text-[#e7ece9]">{a.projectName}</p>
                      <Badge>{a.clientName}</Badge>
                      <ScopeBadge scope={a.totals.recoverableRevenue > 0 ? "out_of_scope" : "in_scope"} />
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">
                      {formatDate(a.createdAt)} · {a.totals.outOfScopeCount} out-of-scope ·{" "}
                      {a.totals.averageConfidence}% confidence
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-brand-text dark:text-[#e7ece9]">
                      {formatINR(a.totals.recoverableRevenue)}
                    </p>
                    <p className="text-xs text-brand-muted">recoverable</p>
                  </div>
                  <button
                    onClick={() => onDelete(a.id)}
                    className="text-brand-muted transition hover:text-scope-out"
                    aria-label="Delete analysis"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
