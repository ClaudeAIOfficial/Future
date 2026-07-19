"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PricePoint } from "@/lib/types";
import { cn } from "@/lib/utils";

const RANGES = [
  { key: "1w", label: "1W", points: 3 },
  { key: "1m", label: "1M", points: 11 },
  { key: "3m", label: "3M", points: 32 },
  { key: "all", label: "All", points: 32 },
] as const;

type RangeKey = (typeof RANGES)[number]["key"];

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/[0.1] bg-overlay/95 px-3.5 py-2.5 shadow-float backdrop-blur-xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">{label}</p>
      <p className="tnum mt-1 font-mono text-sm font-medium text-mint">
        {payload[0].value}% yes
      </p>
    </div>
  );
}

export function ProbabilityChart({ data }: { data: PricePoint[] }) {
  const [range, setRange] = useState<RangeKey>("3m");
  const cfg = RANGES.find((r) => r.key === range)!;
  const sliced = data.slice(-cfg.points);
  const first = sliced[0]?.p ?? 0;
  const last = sliced[sliced.length - 1]?.p ?? 0;
  const up = last >= first;
  const color = up ? "#2DE3A0" : "#F4697B";

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <span className="tnum font-mono text-4xl font-medium text-ink sm:text-5xl">
            {last}%
          </span>
          <span className={cn("tnum font-mono text-sm", up ? "text-mint" : "text-rose")}>
            {up ? "▲" : "▼"} {Math.abs(last - first).toFixed(1)}pt
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={cn(
                "rounded-full px-3 py-1.5 font-mono text-[11px] transition-all duration-500 ease-fluid",
                range === r.key
                  ? "bg-white/[0.08] text-ink"
                  : "text-ink-faint hover:text-ink-dim"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-64 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sliced} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="prob-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.045)" vertical={false} />
            <XAxis
              dataKey="t"
              tick={{ fill: "#5C6467", fontSize: 10, fontFamily: "Geist Mono, monospace" }}
              axisLine={false}
              tickLine={false}
              minTickGap={42}
              dy={8}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: "#5C6467", fontSize: 10, fontFamily: "Geist Mono, monospace" }}
              tickFormatter={(v: number) => `${v}%`}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "rgba(255,255,255,0.15)", strokeDasharray: "3 4" }}
            />
            <Area
              type="monotone"
              dataKey="p"
              stroke={color}
              strokeWidth={2}
              fill="url(#prob-fill)"
              dot={false}
              activeDot={{ r: 4, fill: color, stroke: "#0B0D0F", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
