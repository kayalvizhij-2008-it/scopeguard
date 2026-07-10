"use client";

import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/utils";

export function AnimatedCounter({
  value,
  durationMs = 1400,
  currency = true,
}: {
  value: number;
  durationMs?: number;
  currency?: boolean;
}) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const from = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs]);

  return <span>{currency ? formatINR(display) : display.toLocaleString("en-IN")}</span>;
}
