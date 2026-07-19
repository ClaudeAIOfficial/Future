"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Compass,
  Droplets,
  Gavel,
  Landmark,
  Receipt,
} from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Discussion } from "@/components/discussion";
import { MarketCard } from "@/components/market-card";
import { ProbabilityChart } from "@/components/probability-chart";
import { TradePanel } from "@/components/trade-panel";
import { getMarket, relatedMarkets } from "@/lib/data";
import type { Side } from "@/lib/types";
import {
  CATEGORY_LABEL,
  EASE,
  cn,
  fadeUp,
  fmtDate,
  fmtUSD,
  timeLeft,
} from "@/lib/utils";

function MarketInner() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const market = getMarket(id);

  if (!market) {
    return (
      <div className="mesh flex min-h-[100dvh] items-center justify-center px-5">
        <div className="bezel-lg w-full max-w-md">
          <div className="bezel-core-lg flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
              <Compass className="h-5 w-5 text-ink-faint" strokeWidth={1.5} />
            </span>
            <h1 className="mt-5 text-xl font-semibold">Market not found</h1>
            <p className="mt-2 text-sm text-ink-dim">
              This market may have resolved or never existed. The rest are still
              trading.
            </p>
            <Link href="/markets" className="btn-primary mt-7 px-6 py-2.5">
              Browse markets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sideParam = search.get("side");
  const initialSide: Side | undefined =
    sideParam === "yes" ? "YES" : sideParam === "no" ? "NO" : undefined;

  const related = relatedMarkets(market.id);

  const meta = [
    { icon: Receipt, label: "Volume", value: fmtUSD(market.volume, { compact: true }) },
    { icon: Droplets, label: "Liquidity", value: fmtUSD(market.liquidity, { compact: true }) },
    { icon: CalendarDays, label: "Ends", value: fmtDate(market.endsAt) },
    { icon: Landmark, label: "Source", value: market.resolutionSource, wide: true },
  ];

  return (
    <div className="mesh">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <Link
            href="/markets"
            className="group inline-flex items-center gap-2 text-sm text-ink-dim transition-colors hover:text-ink"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-500 ease-fluid group-hover:-translate-x-1"
              strokeWidth={1.5}
            />
            All markets
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="chip">{CATEGORY_LABEL[market.category]}</span>
            <span className="chip text-mint">{market.ticker}</span>
            <span className="chip" suppressHydrationWarning>
              {timeLeft(market.endsAt)}
            </span>
          </div>

          <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
            {market.question}
          </h1>
        </motion.div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* left column */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE, delay: 0.08 }}
            className="min-w-0"
          >
            <div className="bezel-lg">
              <div className="bezel-core-lg p-5 sm:p-7">
                <ProbabilityChart data={market.history} />
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/[0.05] pt-5 sm:grid-cols-4">
                  {meta.map((m) => (
                    <div key={m.label} className={cn(m.wide && "col-span-2 sm:col-span-1")}>
                      <p className="mono-label flex items-center gap-1.5">
                        <m.icon className="h-3 w-3" strokeWidth={1.5} />
                        {m.label}
                      </p>
                      <p className="tnum mt-1.5 truncate font-mono text-sm text-ink" title={m.value}>
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* about */}
            <div className="mt-10">
              <h2 className="font-semibold tracking-[-0.01em]">About this market</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-dim">
                {market.description}
              </p>
            </div>

            {/* recent trades */}
            <div className="mt-10">
              <h2 className="font-semibold tracking-[-0.01em]">Recent trades</h2>
              <div className="bezel mt-4">
                <div className="bezel-core divide-y divide-white/[0.05] px-2 py-1">
                  {market.trades.map((t) => (
                    <div
                      key={t.id}
                      className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-3 py-3 sm:grid-cols-[3.5rem_1fr_5rem_6rem_5rem] sm:gap-4"
                    >
                      <span
                        className={cn(
                          "inline-flex w-12 justify-center rounded-lg py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                          t.side === "YES"
                            ? "bg-mint-ghost text-mint"
                            : "bg-rose-ghost text-rose"
                        )}
                      >
                        {t.side}
                      </span>
                      <span className="truncate font-mono text-xs text-ink-dim">{t.user}</span>
                      <span className="tnum hidden text-right font-mono text-xs text-ink sm:block">
                        {t.price}¢
                      </span>
                      <span className="tnum hidden text-right font-mono text-xs text-ink-dim sm:block">
                        {t.shares.toLocaleString()} sh
                      </span>
                      <span className="tnum text-right font-mono text-[11px] text-ink-faint">
                        {t.ago}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* resolution */}
            <div className="mt-10">
              <div className="flex items-center gap-2.5">
                <Gavel className="h-4 w-4 text-ink-faint" strokeWidth={1.5} />
                <h2 className="font-semibold tracking-[-0.01em]">Resolution</h2>
              </div>
              <div className="bezel mt-4">
                <div className="bezel-core p-5 sm:p-6">
                  <p className="mono-label">Source</p>
                  <p className="mt-1.5 text-sm text-ink">{market.resolutionSource}</p>
                  <p className="mono-label mt-5">Rules</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-dim">
                    {market.resolutionRules}
                  </p>
                  <p className="mt-5 border-t border-white/[0.05] pt-4 font-mono text-[11px] leading-relaxed text-ink-faint">
                    Winning shares settle at $1.00 · losing shares settle at
                    $0.00 · disputes reviewed by the FutureCast oracle council
                    within 48h of resolution.
                  </p>
                </div>
              </div>
            </div>

            {/* discussion */}
            <div className="mt-10">
              <Discussion seed={market.comments} />
            </div>
          </motion.div>

          {/* right column */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE, delay: 0.16 }}
          >
            <div className="lg:sticky lg:top-28">
              <TradePanel
                key={`${market.id}-${initialSide ?? "none"}`}
                market={market}
                initialSide={initialSide}
              />
            </div>
          </motion.div>
        </div>

        {/* related */}
        {related.length > 0 && (
          <div className="mt-24">
            <motion.h2 {...fadeUp} className="text-2xl font-semibold tracking-[-0.02em]">
              More in {CATEGORY_LABEL[market.category]}
            </motion.h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((m) => (
                <motion.div key={m.id} {...fadeUp}>
                  <MarketCard market={m} />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MarketPage() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh]" aria-hidden="true" />}>
      <MarketInner />
    </Suspense>
  );
}
