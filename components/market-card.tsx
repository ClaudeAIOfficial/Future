"use client";

import { ArrowDownRight, ArrowUpRight, Clock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkline } from "@/components/sparkline";
import type { Market } from "@/lib/types";
import { CATEGORY_LABEL, cn, fmtCents, fmtUSD, timeLeft } from "@/lib/utils";

export function MarketCard({ market, flat = false }: { market: Market; flat?: boolean }) {
  const router = useRouter();
  const no = 100 - market.yes;
  const up = market.change24h >= 0;
  const href = `/market/${market.id}`;

  return (
    <div
      onClick={() => router.push(href)}
      className={cn(
        "bezel group cursor-pointer transition-all duration-700 ease-fluid",
        !flat && "hover:-translate-y-1 hover:border-white/[0.14] hover:shadow-float"
      )}
    >
      <div className="bezel-core flex h-full flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="chip">{CATEGORY_LABEL[market.category]}</span>
          <span
            className="flex items-center gap-1.5 font-mono text-[11px] text-ink-faint"
            suppressHydrationWarning
          >
            <Clock className="h-3 w-3" strokeWidth={1.5} />
            {timeLeft(market.endsAt)}
          </span>
        </div>

        <Link
          href={href}
          onClick={(e) => e.stopPropagation()}
          className="mt-4 line-clamp-2 min-h-[3.25rem] text-[17px] font-medium leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-white"
        >
          {market.question}
        </Link>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="tnum font-mono text-3xl font-medium text-mint">
                {market.yes}%
              </span>
              <span className="mono-label">yes</span>
            </div>
            <div
              className={cn(
                "mt-1 flex items-center gap-1 font-mono text-[11px]",
                up ? "text-mint" : "text-rose"
              )}
            >
              {up ? (
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
              ) : (
                <ArrowDownRight className="h-3 w-3" strokeWidth={1.5} />
              )}
              {Math.abs(market.change24h).toFixed(1)}pt · 24h
            </div>
          </div>
          <Sparkline
            data={market.history.slice(-18)}
            id={market.id}
            positive={up}
            className="h-11 w-28 shrink-0"
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link
            href={`${href}?side=yes`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-2 rounded-xl border border-mint/20 bg-mint-ghost py-2.5 text-sm font-medium text-mint transition-all duration-500 ease-fluid hover:border-mint/50 hover:bg-mint/[0.14] active:scale-[0.98]"
          >
            Yes <span className="tnum font-mono text-xs opacity-80">{fmtCents(market.yes)}</span>
          </Link>
          <Link
            href={`${href}?side=no`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-2 rounded-xl border border-rose/20 bg-rose-ghost py-2.5 text-sm font-medium text-rose transition-all duration-500 ease-fluid hover:border-rose/50 hover:bg-rose/[0.14] active:scale-[0.98]"
          >
            No <span className="tnum font-mono text-xs opacity-80">{fmtCents(no)}</span>
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3.5">
          <span className="mono-label">Volume</span>
          <span className="tnum font-mono text-xs text-ink-dim">
            {fmtUSD(market.volume, { compact: true })}
          </span>
        </div>
      </div>
    </div>
  );
}
