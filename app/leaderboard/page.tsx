"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Crown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useWallet } from "@/app/providers";
import { LEADERBOARD, YOUR_RANK } from "@/lib/data";
import type { LeaderboardPeriod } from "@/lib/types";
import { EASE, cn, fmtUSD } from "@/lib/utils";

const PERIODS: { key: LeaderboardPeriod; label: string }[] = [
  { key: "day", label: "24h" },
  { key: "week", label: "7d" },
  { key: "month", label: "30d" },
  { key: "all", label: "All time" },
];

const MEDAL = ["text-[#F5C86B]", "text-[#C9CDD2]", "text-[#D49A6A]"];

function initials(name: string) {
  return name.replace(/^0x/, "").slice(0, 2).toUpperCase();
}

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<LeaderboardPeriod>("all");
  const { connected, address } = useWallet();

  const rows = LEADERBOARD[period];
  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);
  const you = YOUR_RANK[period];

  return (
    <div className="mesh min-h-[100dvh]">
      <div className="mx-auto max-w-5xl px-5 pb-24 pt-32 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="eyebrow">Leaderboard</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
              The best forecasters
            </h1>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={cn(
                  "rounded-full px-4 py-2 font-mono text-xs transition-all duration-500 ease-fluid",
                  period === p.key
                    ? "bg-white/[0.08] text-ink"
                    : "text-ink-faint hover:text-ink-dim"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={period}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {rows.length > 0 ? (
              <>
            {/* podium */}
            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {podium.map((e, i) => (
                <div
                  key={e.name}
                  className={cn("bezel", i === 0 && "sm:order-2", i === 1 && "sm:order-1", i === 2 && "sm:order-3")}
                >
                  <div
                    className={cn(
                      "bezel-core relative flex h-full flex-col items-center p-6 text-center",
                      i === 0 && "border border-mint/10"
                    )}
                  >
                    {i === 0 && (
                      <span
                        className="pointer-events-none absolute inset-0 rounded-[inherit]"
                        style={{
                          background:
                            "radial-gradient(20rem 8rem at 50% 0%, rgba(45,227,160,0.09), transparent 70%)",
                        }}
                      />
                    )}
                    <Crown className={cn("h-5 w-5", MEDAL[i])} strokeWidth={1.5} />
                    <span className="relative mt-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] font-mono text-lg font-semibold text-ink">
                      {initials(e.name)}
                      <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.12] bg-overlay font-mono text-[10px] text-ink-dim">
                        {e.rank}
                      </span>
                    </span>
                    <p className="mt-4 font-mono text-sm text-ink">{e.name}</p>
                    <p className="font-mono text-[10px] text-ink-faint">{e.address}</p>
                    <p className="tnum mt-4 font-mono text-2xl font-medium text-mint">
                      +{fmtUSD(e.pnl, { compact: true })}
                    </p>
                    <p className="mono-label mt-1">Profit</p>
                    <div className="mt-5 flex w-full items-center justify-between border-t border-white/[0.05] pt-4 font-mono text-[11px] text-ink-dim">
                      <span className="tnum">{e.winRate}% win</span>
                      <span className="tnum">{fmtUSD(e.volume, { compact: true })} vol</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* table */}
            <div className="bezel mt-6 overflow-hidden">
              <div className="bezel-core overflow-x-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      {["Rank", "Trader", "Profit", "Volume", "Win rate", "Markets"].map((h) => (
                        <th key={h} className="mono-label whitespace-nowrap px-5 py-4 font-normal">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {rest.map((e) => (
                      <tr key={e.name} className="transition-colors hover:bg-white/[0.02]">
                        <td className="tnum px-5 py-4 font-mono text-sm text-ink-faint">
                          {String(e.rank).padStart(2, "0")}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] font-mono text-[10px] text-ink-dim">
                              {initials(e.name)}
                            </span>
                            <div>
                              <p className="font-mono text-sm text-ink">{e.name}</p>
                              <p className="font-mono text-[10px] text-ink-faint">{e.address}</p>
                            </div>
                          </div>
                        </td>
                        <td className="tnum px-5 py-4 font-mono text-sm text-mint">
                          +{fmtUSD(e.pnl, { compact: true })}
                        </td>
                        <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">
                          {fmtUSD(e.volume, { compact: true })}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <span className="h-1 w-16 overflow-hidden rounded-full bg-white/[0.07]">
                              <span
                                className="block h-full rounded-full bg-mint/70"
                                style={{ width: `${e.winRate}%` }}
                              />
                            </span>
                            <span className="tnum font-mono text-xs text-ink-dim">{e.winRate}%</span>
                          </div>
                        </td>
                        <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">{e.markets}</td>
                      </tr>
                    ))}
                    {/* you */}
                    <tr className="bg-mint/[0.05]">
                      <td className="tnum px-5 py-4 font-mono text-sm text-mint">{you.rank}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-mint/30 bg-mint-ghost font-mono text-[10px] text-mint">
                            YO
                          </span>
                          <div>
                            <p className="font-mono text-sm text-ink">You</p>
                            <p className="font-mono text-[10px] text-ink-faint">
                              {connected && address ? address : "demo account"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-mint">
                        +{fmtUSD(you.pnl, { compact: true })}
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">
                        {fmtUSD(you.volume, { compact: true })}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="h-1 w-16 overflow-hidden rounded-full bg-white/[0.07]">
                            <span
                              className="block h-full rounded-full bg-mint/70"
                              style={{ width: `${you.winRate}%` }}
                            />
                          </span>
                          <span className="tnum font-mono text-xs text-ink-dim">{you.winRate}%</span>
                        </div>
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">{you.markets}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-4 font-mono text-[11px] text-ink-faint">
              Ranked by realized profit. Ties break on volume. Updated every hour.
            </p>
              </>
            ) : (
              <div className="bezel-lg mt-12">
                <div className="bezel-core-lg relative flex flex-col items-center overflow-hidden px-6 py-20 text-center sm:py-24">
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(30rem 14rem at 50% 0%, rgba(45,227,160,0.08), transparent 65%)",
                    }}
                  />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-mint/25 bg-mint-ghost">
                    <Crown className="h-6 w-6 text-mint" strokeWidth={1.5} />
                  </span>
                  <p className="eyebrow relative mt-7">Season 1</p>
                  <h2 className="relative mt-4 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                    The board is clean
                  </h2>
                  <p className="relative mt-3 max-w-sm text-sm leading-relaxed text-ink-dim">
                    Rankings were reset for launch. Realized profit decides who
                    shows up here — the first settled trades write the first
                    names.
                  </p>
                  <div className="relative mt-8 flex flex-wrap justify-center gap-3">
                    <Link href="/markets" className="btn-primary px-6 py-2.5">
                      Browse markets
                    </Link>
                    <Link href="/create" className="btn-ghost px-6 py-2.5">
                      Create a market
                    </Link>
                  </div>
                  <p className="relative mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                    You · unranked · 0 markets traded
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
