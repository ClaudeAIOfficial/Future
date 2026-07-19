"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpDown, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EASE, cn } from "@/lib/utils";

export type SortKey = "trending" | "volume" | "newest" | "ending";

export const SORT_LABEL: Record<SortKey, string> = {
  trending: "Trending",
  volume: "Volume",
  newest: "Newest",
  ending: "Ending soon",
};

const OPTIONS: SortKey[] = ["trending", "volume", "newest", "ending"];

export function SortMenu({ value, onChange }: { value: SortKey; onChange: (s: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="btn-ghost gap-2 py-2 pl-3.5 pr-3"
      >
        <ArrowUpDown className="h-3.5 w-3.5 text-ink-faint" strokeWidth={1.5} />
        <span className="text-sm">{SORT_LABEL[value]}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-ink-faint transition-transform duration-500 ease-fluid",
            open && "rotate-180"
          )}
          strokeWidth={1.5}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="absolute right-0 top-[calc(100%+8px)] z-30 w-44 rounded-3xl border border-white/[0.09] bg-overlay/95 p-1.5 shadow-float backdrop-blur-xl"
          >
            {OPTIONS.map((o) => (
              <button
                key={o}
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm transition-colors",
                  o === value ? "text-ink" : "text-ink-dim hover:bg-white/[0.05] hover:text-ink"
                )}
              >
                {SORT_LABEL[o]}
                {o === value && <Check className="h-3.5 w-3.5 text-mint" strokeWidth={1.5} />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
