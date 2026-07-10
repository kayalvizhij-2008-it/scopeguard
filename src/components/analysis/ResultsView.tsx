"use client";

import { motion } from "framer-motion";
import { IndianRupee, ListChecks, Gauge, TriangleAlert as AlertTriangle, Download, Printer, FileText, RotateCcw } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { KpiCard } from "@/components/app/KpiCard";
import { RevenueBreakdownChart } from "@/components/charts/RevenueBreakdownChart";
import { RequestsTable } from "@/components/analysis/RequestsTable";
import { EmailComposer } from "@/components/analysis/EmailComposer";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { downloadReport, printReport } from "@/lib/pdf/report";
import { useToast } from "@/components/providers";
import type { AnalysisResult } from "@/types";

export function ResultsView({
  analysis,
  smtpConfigured,
  onReset,
}: {
  analysis: AnalysisResult;
  smtpConfigured: boolean;
  onReset: () => void;
}) {
  const { toast } = useToast();
  const t = analysis.totals;

  const handleDownload = () => {
    try {
      downloadReport(analysis);
      toast("PDF downloaded.", "success");
    } catch {
      toast("Failed to generate PDF. Please try again.", "error");
    }
  };

  const handlePrint = () => {
    try {
      printReport(analysis);
    } catch {
      toast("Failed to open print dialog.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-brand-text dark:text-[#e7ece9]">
            {analysis.projectName}
          </h2>
          <p className="text-sm text-brand-muted">
            {analysis.clientName} · Analyzed via{" "}
            <span className="font-medium uppercase">{analysis.provider}</span>
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-4 w-4" /> New analysis
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={IndianRupee}
          label="Recoverable revenue"
          value={<AnimatedCounter value={t.recoverableRevenue} />}
          accent="primary"
          sub={`${t.totalHours}h total effort`}
        />
        <KpiCard
          icon={AlertTriangle}
          label="Out of scope"
          value={t.outOfScopeCount}
          accent="danger"
          sub={`${t.ambiguousCount} ambiguous`}
          delay={0.05}
        />
        <KpiCard
          icon={ListChecks}
          label="Requests found"
          value={t.totalRequests}
          accent="secondary"
          sub={`${t.inScopeCount} in scope`}
          delay={0.1}
        />
        <KpiCard
          icon={Gauge}
          label="AI confidence"
          value={`${t.averageConfidence}%`}
          accent="accent"
          delay={0.15}
        />
      </div>

      {/* Summary + chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="h-full">
            <CardTitle>Executive summary</CardTitle>
            <p className="mt-3 leading-relaxed text-brand-text dark:text-[#e7ece9]">
              {analysis.executiveSummary}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleDownload}>
                <Download className="h-4 w-4" /> Download PDF
              </Button>
              <Button size="sm" variant="ghost" onClick={handlePrint}>
                <Printer className="h-4 w-4" /> Print
              </Button>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
          <Card className="h-full">
            <div className="mb-2 flex items-center justify-between">
              <CardTitle>Revenue by item</CardTitle>
              <Badge className="border-scope-out/20 bg-scope-out/10 text-scope-out">Out of scope</Badge>
            </div>
            <RevenueBreakdownChart requests={analysis.requests} />
          </Card>
        </motion.div>
      </div>

      {/* Requests */}
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <CardTitle>Detected requests</CardTitle>
          <FileText className="h-5 w-5 text-brand-muted" />
        </div>
        <RequestsTable requests={analysis.requests} />
      </Card>

      {/* Email */}
      <EmailComposer analysis={analysis} smtpConfigured={smtpConfigured} />
    </div>
  );
}
