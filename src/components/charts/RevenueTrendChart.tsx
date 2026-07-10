"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR } from "@/lib/utils";

export interface TrendPoint {
  label: string;
  value: number;
}

export function RevenueTrendChart({ data }: { data: TrendPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="grid h-64 place-items-center text-sm text-brand-muted">
        Run an analysis to see your revenue trend.
      </div>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F4C3A" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#0F4C3A" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6B7280" }} />
        <YAxis
          tick={{ fontSize: 11, fill: "#6B7280" }}
          tickFormatter={(v) => formatINR(Number(v), { compact: true })}
          width={60}
        />
        <Tooltip
          formatter={(v) => [formatINR(Number(v)), "Recoverable"]}
          contentStyle={{ borderRadius: 12, border: "1px solid rgba(0,0,0,0.08)", fontSize: 13 }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#0F4C3A"
          strokeWidth={2.5}
          fill="url(#rev)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
