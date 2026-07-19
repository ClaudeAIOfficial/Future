"use client";

import { animate, motion, useInView } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Flame,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_ICON } from "@/components/category-pills";
import { MarketCard } from "@/components/market-card";
import { Sparkline } from "@/components/sparkline";
import { Ticker } from "@/components/ticker";
import { MARKETS, SITE_STATS, getMarket } from "@/lib/data";
import type { Category } from "@/lib/types";
import { CATEGORY_LABEL, EASE, cn, fadeUp, fadeUpChild, fmtUSD } from "@/lib/utils";

function CountUp({ to, format }: { to: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [v, setV] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: [0.32, 0.72, 0, 1],
      onUpdate: (x) => setV(x),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref} className="tnum">
      {format(v)}
    </span>
  );
}

const STATS = [
  { label: "Total volume", value: SITE_STATS.volume, fmt: (n: number) => fmtUSD(n, { compact: true }) },
  { label: "Live markets", value: SITE_STATS.markets, fmt: (n: number) => Math.round(n).toLocaleString() },
  { label: "Traders", value: SITE_STATS.traders, fmt: (n: number) => `${(n / 1000).toFixed(1)}K` },
  { label: "Paid out", value: SITE_STATS.paidOut, fmt: (n: number) => fmtUSD(n, { compact: true }) },
];

const STEPS = [
  {
    n: "01",
    title: "Pick a market",
    body: "Every market is a single, verifiable yes-or-no question with a public resolution source — from CPI prints to Robinhood Chain TVL.",
  },
  {
    n: "02",
    title: "Buy Yes or No",
    body: "Prices are probabilities. A share of Yes at 34¢ means the market puts the odds at 34%. Trade the side you think is mispriced.",
  },
  {
    n: "03",
    title: "Settle at $1",
    body: "When the market resolves, winning shares settle at $1 and losing shares settle at $0. Claim your payout straight to your balance.",
  },
];

export default function Home() {
  const featured = MARKETS.filter((m) => m.featured);
  const heroMarket = getMarket("btc-150k")!;
  const heroBack = getMarket("eth-ath")!;

  const trendingRows = [...MARKETS]
    .sort(
      (a, b) =>
        b.volume * (1 + Math.abs(b.change24h) / 8) - a.volume * (1 + Math.abs(a.change24h) / 8)
    )
    .filter((m) => m.trending)
    .slice(0, 5);

  const categories = (Object.keys(CATEGORY_LABEL) as Category[]).map((c) => {
    const inCat = MARKETS.filter((m) => m.category === c);
    const top = [...inCat].sort((a, b) => b.volume - a.volume)[0];
    return { c, count: inCat.length, top };
  });

  return (
    <div className="mesh">
      {/* ---------------- hero ---------------- */}
      <section className="relative overflow-hidden">
        <div className="grid-fade pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-36 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-44">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="eyebrow"
            >
              <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-mint" />
              Prediction markets · live
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.08 }}
              className="mt-6 text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.4rem]"
            >
              Trade what
              <br />
              happens <span className="text-mint">next.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.18 }}
              className="mt-6 max-w-md text-lg leading-relaxed text-ink-dim"
            >
              Create and trade prediction markets around stocks, crypto, and
              onchain events.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.28 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Link href="/markets" className="btn-primary group py-2.5 pl-6 pr-2">
                Explore markets
                <span className="icon-orb group-hover:-translate-y-px group-hover:translate-x-1 group-hover:scale-105">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </span>
              </Link>
              <Link href="/create" className="btn-ghost px-6 py-3">
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                Create a market
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="mt-14 grid max-w-lg grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4"
            >
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="font-mono text-xl font-medium text-ink">
                    <CountUp to={s.value} format={s.fmt} />
                  </p>
                  <p className="mono-label mt-1.5">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* floating live cards */}
          <div className="relative hidden lg:block">
            <motion.div
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: -3 }}
              transition={{ duration: 1, ease: EASE, delay: 0.4 }}
              className="absolute -right-4 top-10 w-[86%] opacity-50 blur-[1px]"
            >
              <MarketCard market={heroBack} flat />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 48 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE, delay: 0.24 }}
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="relative"
              >
                <span className="absolute -top-3 left-6 z-10 flex items-center gap-1.5 rounded-full border border-mint/30 bg-[#07130E] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mint">
                  <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-mint" />
                  Live
                </span>
                <MarketCard market={heroMarket} flat />
              </motion.div>
            </motion.div>
          </div>
        </div>

        <Ticker />
      </section>

      {/* ---------------- featured ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pt-24 lg:pt-32">
        <motion.div {...fadeUp} className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Featured</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              Markets moving right now
            </h2>
          </div>
          <Link
            href="/markets"
            className="group hidden items-center gap-1.5 text-sm text-ink-dim transition-colors hover:text-ink sm:flex"
          >
            View all
            <ArrowRight
              className="h-4 w-4 transition-transform duration-500 ease-fluid group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </motion.div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {featured.map((m, i) => (
            <motion.div key={m.id} {...fadeUpChild(i)}>
              <MarketCard market={m} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- trending board ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pt-24 lg:pt-32">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <motion.div {...fadeUp}>
            <p className="eyebrow">
              <Flame className="h-3 w-3 text-mint" strokeWidth={1.5} />
              Trending
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              Where the volume is going
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-ink-dim">
              Ranked by 24-hour flow and price movement. When probabilities
              reprice fast, the crowd is telling you something.
            </p>
            <Link
              href="/markets?sort=trending"
              className="btn-ghost group mt-8 py-2.5 pl-5 pr-2"
            >
              See all trending
              <span className="icon-orb bg-white/[0.06] group-hover:-translate-y-px group-hover:translate-x-1">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </span>
            </Link>
          </motion.div>

          <motion.div {...fadeUp} className="bezel-lg">
            <div className="bezel-core-lg divide-y divide-white/[0.05] px-2 py-1">
              {trendingRows.map((m, i) => (
                <Link
                  key={m.id}
                  href={`/market/${m.id}`}
                  className="group flex items-center gap-4 rounded-2xl px-3 py-4 transition-colors duration-300 hover:bg-white/[0.03] sm:gap-5 sm:px-4"
                >
                  <span className="tnum w-7 shrink-0 font-mono text-lg text-ink-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink transition-colors group-hover:text-white sm:text-[15px]">
                      {m.question}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-ink-faint">
                      {fmtUSD(m.volume, { compact: true })} vol ·{" "}
                      {CATEGORY_LABEL[m.category]}
                    </p>
                  </div>
                  <Sparkline
                    data={m.history.slice(-14)}
                    id={`tr-${m.id}`}
                    positive={m.change24h >= 0}
                    className="hidden h-8 w-20 shrink-0 sm:block"
                  />
                  <div className="w-16 shrink-0 text-right">
                    <p className="tnum font-mono text-base font-medium text-ink">{m.yes}%</p>
                    <p
                      className={cn(
                        "tnum font-mono text-[11px]",
                        m.change24h >= 0 ? "text-mint" : "text-rose"
                      )}
                    >
                      {m.change24h >= 0 ? "▲" : "▼"}
                      {Math.abs(m.change24h).toFixed(1)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- how it works ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pt-24 lg:pt-32">
        <motion.div {...fadeUp} className="max-w-xl">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
            Probabilities you can hold
          </h2>
        </motion.div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div key={s.n} {...fadeUpChild(i)} className="bezel h-full">
              <div className="bezel-core flex h-full flex-col p-6">
                <span className="font-mono text-sm text-mint">{s.n}</span>
                <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em]">{s.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-dim">{s.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- categories ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pt-24 lg:pt-32">
        <motion.div {...fadeUp} className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Categories</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              Four arenas, one price of truth
            </h2>
          </div>
        </motion.div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(({ c, count, top }, i) => {
            const Icon = CATEGORY_ICON[c];
            return (
              <motion.div key={c} {...fadeUpChild(i)}>
                <Link
                  href={`/markets?cat=${c}`}
                  className="bezel group block h-full transition-all duration-700 ease-fluid hover:-translate-y-1 hover:border-white/[0.14]"
                >
                  <div className="bezel-core flex h-full flex-col p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-mint/20 bg-mint-ghost text-mint">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    </span>
                    <h3 className="mt-5 font-semibold tracking-[-0.01em]">
                      {CATEGORY_LABEL[c]}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-ink-faint">
                      {count} live markets
                    </p>
                    <p className="mt-5 line-clamp-2 border-t border-white/[0.05] pt-4 text-xs leading-relaxed text-ink-dim">
                      Top: {top.question}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mx-auto max-w-6xl px-5 pt-24 lg:pt-32">
        <motion.div {...fadeUp} className="bezel-lg">
          <div className="bezel-core-lg relative overflow-hidden px-6 py-16 text-center sm:px-12 lg:py-20">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(36rem 18rem at 50% 120%, rgba(45,227,160,0.12), transparent 60%)",
              }}
            />
            <p className="eyebrow relative">
              <Sparkles className="h-3 w-3 text-mint" strokeWidth={1.5} />
              Creator tools
            </p>
            <h2 className="relative mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              Have a view no one is trading yet?
            </h2>
            <p className="relative mx-auto mt-4 max-w-md leading-relaxed text-ink-dim">
              Launch your own market in minutes. Our AI tightens vague questions
              into clean, resolvable ones.
            </p>
            <div className="relative mt-9 flex justify-center">
              <Link href="/create" className="btn-primary group py-2.5 pl-6 pr-2">
                Create a market
                <span className="icon-orb group-hover:-translate-y-px group-hover:translate-x-1 group-hover:scale-105">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </span>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
