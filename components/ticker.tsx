import Link from "next/link";
import { MARKETS } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Ticker() {
  const items = MARKETS.map((m) => ({
    id: m.id,
    ticker: m.ticker,
    yes: m.yes,
    up: m.change24h >= 0,
    change: Math.abs(m.change24h).toFixed(1),
  }));
  const loop = [...items, ...items];

  return (
    <div className="relative overflow-hidden border-y border-white/[0.05] bg-white/[0.012] py-2.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-base to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-base to-transparent" />
      <div className="marquee-track flex w-max animate-marquee items-center gap-8">
        {loop.map((it, i) => (
          <Link
            key={`${it.id}-${i}`}
            href={`/market/${it.id}`}
            className="flex items-center gap-2.5 whitespace-nowrap font-mono text-[11px] tracking-wide text-ink-dim transition-colors hover:text-ink"
          >
            <span className="text-ink-faint">{it.ticker}</span>
            <span className="tnum text-ink">{it.yes}¢</span>
            <span className={cn("tnum", it.up ? "text-mint" : "text-rose")}>
              {it.up ? "▲" : "▼"}
              {it.change}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
