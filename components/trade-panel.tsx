"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import { useToast, useWallet } from "@/app/providers";
import type { Market, Side } from "@/lib/types";
import { cn, fmtCents, fmtNum, fmtUSD, quote } from "@/lib/utils";

export function TradePanel({ market, initialSide }: { market: Market; initialSide?: Side }) {
  const { connected, openModal } = useWallet();
  const { push } = useToast();

  const [side, setSide] = useState<Side>(initialSide ?? "YES");
  const [amount, setAmount] = useState<string>("50");
  const [placed, setPlaced] = useState(false);

  const priceCents = side === "YES" ? market.yes : 100 - market.yes;
  const amt = Math.max(0, parseFloat(amount) || 0);
  const q = useMemo(() => quote(amt, priceCents), [amt, priceCents]);
  const yesSide = side === "YES";

  const bump = (v: number) => setAmount(String(Math.round((amt + v) * 100) / 100));

  const place = () => {
    if (!connected) {
      openModal();
      return;
    }
    if (amt <= 0 || placed) return;
    setPlaced(true);
    push(`Bought ${fmtNum(q.shares)} ${side} shares · ${fmtCents(priceCents)}`);
    setTimeout(() => {
      setPlaced(false);
      setAmount("50");
    }, 1900);
  };

  return (
    <div className="bezel-lg">
      <div className="bezel-core-lg p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="mono-label">Place a trade</p>
          <p className="font-mono text-[11px] text-ink-faint">Fees $0.00 · demo</p>
        </div>

        {/* side selector */}
        <div className="relative mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-1">
          <motion.span
            layout
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            className={cn(
              "absolute inset-y-1 w-[calc(50%-0.375rem)] rounded-xl",
              yesSide ? "left-1 bg-mint/[0.12]" : "left-[calc(50%+0.125rem)] bg-rose/[0.12]"
            )}
          />
          {(["YES", "NO"] as Side[]).map((s) => {
            const p = s === "YES" ? market.yes : 100 - market.yes;
            const active = side === s;
            return (
              <button
                key={s}
                onClick={() => setSide(s)}
                className={cn(
                  "relative z-10 flex flex-col items-center rounded-xl py-3 transition-colors duration-300",
                  active
                    ? s === "YES"
                      ? "text-mint"
                      : "text-rose"
                    : "text-ink-faint hover:text-ink-dim"
                )}
              >
                <span className="text-sm font-semibold tracking-wide">{s}</span>
                <span className="tnum mt-0.5 font-mono text-xs opacity-80">{fmtCents(p)}</span>
              </button>
            );
          })}
        </div>

        {/* amount */}
        <div className="mt-4">
          <label htmlFor="trade-amount" className="mono-label">
            Amount
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-faint">
              $
            </span>
            <input
              id="trade-amount"
              type="number"
              inputMode="decimal"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="field tnum pl-8 font-mono text-lg"
              placeholder="0.00"
            />
          </div>
          <div className="mt-2 flex gap-2">
            {[10, 50, 100].map((v) => (
              <button
                key={v}
                onClick={() => bump(v)}
                className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.02] py-2 font-mono text-xs text-ink-dim transition-all duration-300 hover:border-white/[0.16] hover:text-ink active:scale-[0.97]"
              >
                +${v}
              </button>
            ))}
            <button
              onClick={() => setAmount("1000")}
              className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.02] py-2 font-mono text-xs text-ink-dim transition-all duration-300 hover:border-white/[0.16] hover:text-ink active:scale-[0.97]"
            >
              Max
            </button>
          </div>
        </div>

        {/* quote */}
        <div className="mt-5 flex flex-col gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
          <Row label="Avg price" value={fmtCents(priceCents)} />
          <Row label="Shares" value={fmtNum(q.shares)} />
          <Row label="Potential payout" value={fmtUSD(q.payout)} strong />
          <Row
            label="Profit if right"
            value={`${q.profit >= 0 ? "+" : ""}${fmtUSD(q.profit)} (${q.roi >= 0 ? "+" : ""}${q.roi.toFixed(0)}%)`}
            tone={yesSide ? "mint" : "rose"}
          />
        </div>

        <button
          onClick={place}
          disabled={connected && (amt <= 0 || placed)}
          className={cn(
            "btn mt-5 w-full py-3.5 text-[15px] font-semibold",
            placed
              ? "bg-white/[0.06] text-mint"
              : yesSide
                ? "bg-mint text-[#04140D] hover:bg-mint-soft hover:shadow-mint-glow"
                : "bg-rose text-[#1B0508] hover:bg-[#F98A98] hover:shadow-[0_0_40px_-8px_rgba(244,105,123,0.35)]"
          )}
        >
          {placed ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2} /> Position opened
            </>
          ) : connected ? (
            <>
              Buy {yesSide ? "Yes" : "No"} · {fmtCents(priceCents)}
            </>
          ) : (
            <>Connect wallet to trade</>
          )}
        </button>

        <p className="mt-3.5 text-center font-mono text-[10px] leading-relaxed text-ink-faint">
          Winning shares settle at $1 · losing shares settle at $0
        </p>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  strong,
  tone,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "mint" | "rose";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-ink-faint">{label}</span>
      <span
        className={cn(
          "tnum font-mono text-sm",
          strong ? "font-medium text-ink" : "text-ink-dim",
          tone === "mint" && "text-mint",
          tone === "rose" && "text-rose"
        )}
      >
        {value}
      </span>
    </div>
  );
}
