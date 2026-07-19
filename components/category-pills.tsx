"use client";

import { Bitcoin, CandlestickChart, Feather, Landmark, LayoutGrid } from "lucide-react";
import type { Category } from "@/lib/types";
import { CATEGORY_LABEL, cn } from "@/lib/utils";

export type CategoryFilter = Category | "all";

export const CATEGORY_ICON: Record<CategoryFilter, typeof Bitcoin> = {
  all: LayoutGrid,
  crypto: Bitcoin,
  stocks: CandlestickChart,
  economy: Landmark,
  "robinhood-chain": Feather,
};

const ORDER: CategoryFilter[] = ["all", "crypto", "stocks", "economy", "robinhood-chain"];

export function CategoryPills({
  value,
  onChange,
  counts,
}: {
  value: CategoryFilter;
  onChange: (c: CategoryFilter) => void;
  counts?: Partial<Record<CategoryFilter, number>>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ORDER.map((c) => {
        const Icon = CATEGORY_ICON[c];
        const active = value === c;
        return (
          <button
            key={c}
            onClick={() => onChange(c)}
            className={cn(
              "flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-all duration-500 ease-fluid active:scale-[0.97]",
              active
                ? "border-mint/40 bg-mint-ghost text-mint"
                : "border-white/[0.08] bg-white/[0.02] text-ink-dim hover:border-white/[0.18] hover:text-ink"
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
            {c === "all" ? "All markets" : CATEGORY_LABEL[c]}
            {counts?.[c] !== undefined && (
              <span
                className={cn(
                  "tnum font-mono text-[10px]",
                  active ? "text-mint/70" : "text-ink-faint"
                )}
              >
                {counts[c]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
