"use client";

import { motion } from "framer-motion";
import { Search, SearchX } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { CategoryPills, type CategoryFilter } from "@/components/category-pills";
import { MarketCard } from "@/components/market-card";
import { SortMenu, type SortKey } from "@/components/sort-menu";
import { MARKETS } from "@/lib/data";
import { EASE, fadeUpChild } from "@/lib/utils";

const VALID_CATS: CategoryFilter[] = ["all", "crypto", "stocks", "economy", "robinhood-chain"];
const VALID_SORTS: SortKey[] = ["trending", "volume", "newest", "ending"];

function MarketsInner() {
  const params = useSearchParams();

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<SortKey>("trending");

  // sync URL params (from navbar search / footer / category tiles) into state
  useEffect(() => {
    setQ(params.get("q") ?? "");
    const pc = params.get("cat") as CategoryFilter | null;
    if (pc && VALID_CATS.includes(pc)) setCat(pc);
    const ps = params.get("sort") as SortKey | null;
    if (ps && VALID_SORTS.includes(ps)) setSort(ps);
  }, [params]);

  const counts = useMemo(() => {
    const c: Partial<Record<CategoryFilter, number>> = { all: MARKETS.length };
    for (const m of MARKETS) c[m.category] = (c[m.category] ?? 0) + 1;
    return c;
  }, []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = MARKETS.filter(
      (m) =>
        (cat === "all" || m.category === cat) &&
        (!term ||
          m.question.toLowerCase().includes(term) ||
          m.ticker.toLowerCase().includes(term))
    );
    const sorted = [...filtered];
    switch (sort) {
      case "trending":
        sorted.sort(
          (a, b) =>
            b.volume * (1 + Math.abs(b.change24h) / 8) -
            a.volume * (1 + Math.abs(a.change24h) / 8)
        );
        break;
      case "volume":
        sorted.sort((a, b) => b.volume - a.volume);
        break;
      case "newest":
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case "ending":
        sorted.sort((a, b) => a.endsAt.localeCompare(b.endsAt));
        break;
    }
    return sorted;
  }, [q, cat, sort]);

  return (
    <div className="mesh min-h-[100dvh]">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <p className="eyebrow">Markets</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Every question has a price
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
          className="mt-10 flex flex-col gap-4"
        >
          <div className="relative max-w-xl">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              strokeWidth={1.5}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by question or ticker — try “bitcoin” or “fed”"
              className="field rounded-full pl-11"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <CategoryPills value={cat} onChange={setCat} counts={counts} />
            <SortMenu value={sort} onChange={setSort} />
          </div>
        </motion.div>

        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">
          {results.length} {results.length === 1 ? "market" : "markets"}
        </p>

        {results.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((m, i) => (
              <motion.div key={m.id} {...fadeUpChild(Math.min(i, 8))}>
                <MarketCard market={m} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bezel mt-5">
            <div className="bezel-core flex flex-col items-center px-6 py-20 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
                <SearchX className="h-5 w-5 text-ink-faint" strokeWidth={1.5} />
              </span>
              <p className="mt-5 font-medium">No markets match “{q}”</p>
              <p className="mt-1.5 max-w-xs text-sm text-ink-dim">
                Try a different term, or launch this market yourself.
              </p>
              <button
                onClick={() => {
                  setQ("");
                  setCat("all");
                }}
                className="btn-ghost mt-6 px-5 py-2.5"
              >
                Clear search
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MarketsPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[100dvh]" aria-hidden="true" />}
    >
      <MarketsInner />
    </Suspense>
  );
}
