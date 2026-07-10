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
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (from === value) return;

    const start = performance.now();
    const diff = value - from;

    const animate = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + diff * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs]);

  return <span>{currency ? formatINR(display) : display.toLocaleString("en-IN")}</span>;
}
