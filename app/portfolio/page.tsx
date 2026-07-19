"use client";

import { motion } from "framer-motion";
import { Check, Gift, Loader2, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useToast, useWallet } from "@/app/providers";
import {
  BALANCE_HISTORY,
  PORTFOLIO_CASH,
  POSITIONS,
  RESOLVED,
  STARTING_BALANCE,
  getMarket,
} from "@/lib/data";
import { EASE, cn, fadeUp, fmtDate, fmtUSD } from "@/lib/utils";

function BalanceTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/[0.1] bg-overlay/95 px-3.5 py-2.5 shadow-float backdrop-blur-xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">{label}</p>
      <p className="tnum mt-1 font-mono text-sm font-medium text-mint">
        {fmtUSD(payload[0].value)}
      </p>
    </div>
  );
}

export default function PortfolioPage() {
  const { connected, openModal } = useWallet();
  const { push } = useToast();

  const [claimed, setClaimed] = useState<Set<string>>(
    () => new Set(RESOLVED.filter((r) => r.claimed).map((r) => r.id))
  );
  const [claiming, setClaiming] = useState<string | null>(null);
  const [cashBonus, setCashBonus] = useState(0);

  const rows = useMemo(
    () =>
      POSITIONS.map((p) => {
        const market = getMarket(p.marketId)!;
        const current = (p.side === "YES" ? market.yes : 100 - market.yes) / 100;
        const cost = p.shares * p.avgPrice;
        const value = p.shares * current;
        return {
          ...p,
          market,
          current,
          cost,
          value,
          pnl: value - cost,
          payout: p.shares, // $1 per winning share
        };
      }),
    []
  );

  const positionsValue = rows.reduce((s, r) => s + r.value, 0);
  const totalCost = rows.reduce((s, r) => s + r.cost, 0);
  const openPnl = positionsValue - totalCost;
  const potentialPayout = rows.reduce((s, r) => s + r.payout, 0);
  const cash = PORTFOLIO_CASH + cashBonus;
  const totalValue = cash + positionsValue;
  const totalPnl = totalValue - STARTING_BALANCE;
  const pnlPct = STARTING_BALANCE > 0 ? (totalPnl / STARTING_BALANCE) * 100 : null;

  const claimables = RESOLVED.filter((r) => r.result === "won" && !claimed.has(r.id));

  const claim = (id: string, amount: number) => {
    if (claiming) return;
    setClaiming(id);
    setTimeout(() => {
      setClaimed((s) => new Set(s).add(id));
      setCashBonus((b) => b + amount);
      setClaiming(null);
      push(`Claimed ${fmtUSD(amount)} to your balance`);
    }, 900);
  };

  const stats = [
    { label: "Cash balance", value: fmtUSD(cash), tone: "" },
    { label: "Positions value", value: fmtUSD(positionsValue), tone: "" },
    {
      label: "Total P&L",
      value: `${totalPnl > 0 ? "+" : ""}${fmtUSD(totalPnl)}${
        pnlPct !== null ? ` (${totalPnl > 0 ? "+" : ""}${pnlPct.toFixed(1)}%)` : ""
      }`,
      tone: totalPnl > 0 ? "text-mint" : totalPnl < 0 ? "text-rose" : "",
    },
    { label: "Potential payout", value: fmtUSD(potentialPayout), tone: "" },
  ];

  return (
    <div className="mesh min-h-[100dvh]">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="eyebrow">
              Portfolio
              <span className="ml-1 text-mint">· Demo account</span>
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
              Your book
            </h1>
          </div>
          {!connected && (
            <button onClick={openModal} className="btn-ghost px-5 py-2.5 text-sm">
              Connect wallet to trade this book
            </button>
          )}
        </motion.div>

        {/* stat row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
          className="bezel-lg mt-10"
        >
          <div className="bezel-core-lg grid grid-cols-2 divide-white/[0.05] lg:grid-cols-4 lg:divide-x">
            {stats.map((s) => (
              <div key={s.label} className="p-5 sm:p-6">
                <p className="mono-label">{s.label}</p>
                <p className={cn("tnum mt-2 font-mono text-xl font-medium sm:text-2xl", s.tone || "text-ink")}>
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* chart + claimables */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <motion.div {...fadeUp} className="bezel-lg">
            <div className="bezel-core-lg p-5 sm:p-7">
              <div className="flex items-center gap-2.5">
                <TrendingUp className="h-4 w-4 text-mint" strokeWidth={1.5} />
                <p className="mono-label">Account value · 90 days</p>
              </div>
              {BALANCE_HISTORY.length > 1 ? (
                <div className="mt-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={BALANCE_HISTORY} margin={{ top: 6, right: 0, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="bal-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2DE3A0" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#2DE3A0" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="t"
                      tick={{ fill: "#5C6467", fontSize: 10, fontFamily: "Geist Mono, monospace" }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={48}
                      dy={8}
                    />
                    <YAxis
                      domain={["dataMin - 400", "dataMax + 400"]}
                      tick={{ fill: "#5C6467", fontSize: 10, fontFamily: "Geist Mono, monospace" }}
                      tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
                      axisLine={false}
                      tickLine={false}
                      width={46}
                    />
                    <Tooltip
                      content={<BalanceTooltip />}
                      cursor={{ stroke: "rgba(255,255,255,0.15)", strokeDasharray: "3 4" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="p"
                      stroke="#2DE3A0"
                      strokeWidth={2}
                      fill="url(#bal-fill)"
                      dot={false}
                      activeDot={{ r: 4, fill: "#2DE3A0", stroke: "#0B0D0F", strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                </div>
              ) : (
                <div className="mt-5 flex h-56 flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] text-center">
                  <p className="tnum font-mono text-4xl font-medium text-ink">$0.00</p>
                  <p className="mt-3 max-w-[250px] text-xs leading-relaxed text-ink-faint">
                    Fresh book. Your account value starts charting the moment
                    your first position opens.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div {...fadeUp} className="bezel-lg">
            <div className="bezel-core-lg flex h-full flex-col p-5 sm:p-7">
              <div className="flex items-center gap-2.5">
                <Gift className="h-4 w-4 text-mint" strokeWidth={1.5} />
                <p className="mono-label">Claimable winnings</p>
              </div>
              {claimables.length > 0 ? (
                <div className="mt-5 flex flex-col gap-3">
                  {claimables.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-mint/20 bg-mint-ghost p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{r.question}</p>
                        <p className="tnum mt-1 font-mono text-xs text-ink-dim">
                          {r.shares.toLocaleString()} {r.side} · resolved {fmtDate(r.resolvedOn)}
                        </p>
                      </div>
                      <button
                        onClick={() => claim(r.id, r.payout)}
                        disabled={claiming === r.id}
                        className="btn-primary shrink-0 px-4 py-2 text-sm"
                      >
                        {claiming === r.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <>Claim {fmtUSD(r.payout)}</>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-10 text-center">
                  <Check className="h-5 w-5 text-mint" strokeWidth={1.5} />
                  <p className="mt-3 text-sm font-medium">All settled up</p>
                  <p className="mt-1 text-xs text-ink-faint">
                    Winnings land here the moment a market resolves your way.
                  </p>
                </div>
              )}
              <p className="mt-auto pt-5 font-mono text-[10px] leading-relaxed text-ink-faint">
                Winning shares settle at $1 · losing shares settle at $0
              </p>
            </div>
          </motion.div>
        </div>

        {/* open positions */}
        <motion.div {...fadeUp} className="mt-14">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">Open positions</h2>
          {rows.length > 0 ? (
          <div className="bezel mt-5 overflow-hidden">
            <div className="bezel-core overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {["Market", "Side", "Shares", "Avg", "Now", "Value", "P&L", "Payout"].map(
                      (h) => (
                        <th key={h} className="mono-label whitespace-nowrap px-5 py-4 font-normal">
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {rows.map((r) => (
                    <tr key={r.marketId} className="group transition-colors hover:bg-white/[0.02]">
                      <td className="max-w-[280px] px-5 py-4">
                        <Link
                          href={`/market/${r.marketId}`}
                          className="line-clamp-1 text-sm font-medium text-ink transition-colors group-hover:text-white"
                        >
                          {r.market.question}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                            r.side === "YES" ? "bg-mint-ghost text-mint" : "bg-rose-ghost text-rose"
                          )}
                        >
                          {r.side}
                        </span>
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">
                        {r.shares.toLocaleString()}
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">
                        {Math.round(r.avgPrice * 100)}¢
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink">
                        {Math.round(r.current * 100)}¢
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink">
                        {fmtUSD(r.value)}
                      </td>
                      <td
                        className={cn(
                          "tnum px-5 py-4 font-mono text-sm",
                          r.pnl >= 0 ? "text-mint" : "text-rose"
                        )}
                      >
                        {r.pnl >= 0 ? "+" : ""}
                        {fmtUSD(r.pnl)}
                      </td>
                      <td className="tnum px-5 py-4 font-mono text-sm text-ink-dim">
                        {fmtUSD(r.payout)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          ) : (
            <div className="bezel mt-5">
              <div className="bezel-core flex flex-col items-center px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
                  <TrendingUp className="h-5 w-5 text-ink-faint" strokeWidth={1.5} />
                </span>
                <p className="mt-5 font-medium">No open positions</p>
                <p className="mt-1.5 max-w-xs text-sm text-ink-dim">
                  Pick a market, buy the side you believe, and it shows up here
                  with live P&L.
                </p>
                <Link href="/markets" className="btn-primary mt-6 px-6 py-2.5">
                  Browse markets
                </Link>
              </div>
            </div>
          )}
          {rows.length > 0 && (
          <p className="mt-3 font-mono text-[11px] text-ink-faint">
            Open P&L:{" "}
            <span className={openPnl >= 0 ? "text-mint" : "text-rose"}>
              {openPnl >= 0 ? "+" : ""}
              {fmtUSD(openPnl)}
            </span>{" "}
            · Payout shows the settlement value if every position resolves in your favor.
          </p>
          )}
        </motion.div>

        {/* resolved */}
        {RESOLVED.length > 0 && (
        <motion.div {...fadeUp} className="mt-14">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">Resolved markets</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {RESOLVED.map((r) => (
              <div key={r.id} className="bezel">
                <div className="bezel-core flex h-full flex-col p-5">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        r.result === "won" ? "bg-mint-ghost text-mint" : "bg-rose-ghost text-rose"
                      )}
                    >
                      {r.result}
                    </span>
                    <span className="font-mono text-[11px] text-ink-faint">
                      {fmtDate(r.resolvedOn)}
                    </span>
                  </div>
                  <p className="mt-4 flex-1 text-sm font-medium leading-snug">{r.question}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3.5">
                    <span className="tnum font-mono text-xs text-ink-dim">
                      {r.shares.toLocaleString()} {r.side}
                    </span>
                    <span
                      className={cn(
                        "tnum font-mono text-sm font-medium",
                        r.result === "won" ? "text-mint" : "text-rose"
                      )}
                    >
                      {r.result === "won" ? `+${fmtUSD(r.payout)}` : "settled $0"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
        )}
      </div>
    </div>
  );
}
