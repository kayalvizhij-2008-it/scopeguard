"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR } from "@/lib/utils";
import type { ClassifiedRequest } from "@/types";

const SEVERITY_COLORS: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#CA8A04",
  low: "#64748B",
};

export function RevenueBreakdownChart({ requests }: { requests: ClassifiedRequest[] }) {
  const data = requests
    .filter((r) => r.scope === "out_of_scope")
    .map((r) => ({
      name: r.category || r.text.slice(0, 18),
      value: r.estimatedRevenue,
      severity: r.severity,
    }))
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return (
      <div className="grid h-64 place-items-center text-sm text-brand-muted">
        No out-of-scope revenue detected.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: "#6B7280" }}
          interval={0}
          angle={-15}
          textAnchor="end"
          height={50}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#6B7280" }}
          tickFormatter={(v) => formatINR(Number(v), { compact: true })}
          width={60}
        />
        <Tooltip
          formatter={(v) => [formatINR(Number(v)), "Revenue"]}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid rgba(0,0,0,0.08)",
            fontSize: 13,
          }}
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={`${d.name}-${i}`} fill={SEVERITY_COLORS[d.severity] ?? "#0F4C3A"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
