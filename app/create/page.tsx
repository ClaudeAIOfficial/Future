"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useToast } from "@/app/providers";
import { CATEGORY_ICON } from "@/components/category-pills";
import { MarketCard } from "@/components/market-card";
import { genHistory } from "@/lib/data";
import type { Category, Market } from "@/lib/types";
import { CATEGORY_LABEL, EASE, cn, fmtDate, fmtUSD, improveQuestion } from "@/lib/utils";

const STEPS = ["Question", "Resolution", "Liquidity & preview"];
const CATS: Category[] = ["crypto", "stocks", "economy", "robinhood-chain"];

export default function CreatePage() {
  const { push } = useToast();

  const [step, setStep] = useState(0);
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState<Category>("crypto");
  const [yesLabel, setYesLabel] = useState("Yes");
  const [noLabel, setNoLabel] = useState("No");
  const [endDate, setEndDate] = useState("");
  const [source, setSource] = useState("");
  const [liquidity, setLiquidity] = useState("500");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNotes, setAiNotes] = useState<string[]>([]);
  const [created, setCreated] = useState(false);

  const [minDate] = useState(() =>
    new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  );

  const liq = Math.max(0, parseFloat(liquidity) || 0);

  const stepValid = [
    question.trim().length >= 10,
    endDate >= minDate && source.trim().length >= 3 && !!yesLabel.trim() && !!noLabel.trim(),
    liq >= 100,
  ][step];

  const runAI = () => {
    if (aiBusy || question.trim().length < 3) return;
    setAiBusy(true);
    setAiNotes([]);
    // demo stub — swap for a real LLM call in production
    setTimeout(() => {
      const out = improveQuestion(question, category, endDate || undefined, source || undefined);
      setQuestion(out.question);
      if (!source && out.source) setSource(out.source);
      setAiNotes(out.notes);
      setAiBusy(false);
    }, 1100);
  };

  const preview: Market = useMemo(
    () => ({
      id: "preview",
      question: question.trim() || "Your question appears here — make it verifiable",
      category,
      yes: 50,
      change24h: 0,
      volume: liq,
      liquidity: liq,
      endsAt: endDate || minDate,
      createdAt: minDate,
      ticker: "NEW",
      description: "",
      resolutionSource: source,
      resolutionRules: "",
      history: genHistory("preview-" + (question.length % 7), 47, 50, 18),
      trades: [],
      comments: [],
    }),
    [question, category, liq, endDate, source, minDate]
  );

  const submit = () => {
    setCreated(true);
    push("Market submitted for review");
  };

  const reset = () => {
    setStep(0);
    setQuestion("");
    setCategory("crypto");
    setYesLabel("Yes");
    setNoLabel("No");
    setEndDate("");
    setSource("");
    setLiquidity("500");
    setAiNotes([]);
    setCreated(false);
  };

  if (created) {
    return (
      <div className="mesh min-h-[100dvh]">
        <div className="mx-auto flex max-w-2xl flex-col items-center px-5 pb-24 pt-40 text-center">
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex h-16 w-16 items-center justify-center rounded-full border border-mint/30 bg-mint-ghost shadow-mint-glow"
          >
            <CheckCircle2 className="h-7 w-7 text-mint" strokeWidth={1.5} />
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
            className="mt-7 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl"
          >
            Market submitted
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.18 }}
            className="mt-3 max-w-md text-ink-dim"
          >
            The oracle council runs a quick review of new questions — yours
            should go live within the hour, seeded with{" "}
            <span className="text-ink">{fmtUSD(liq)}</span> of liquidity.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.26 }}
            className="mt-10 w-full max-w-md text-left"
          >
            <MarketCard market={preview} flat />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 flex flex-wrap justify-center gap-3"
          >
            <Link href="/markets" className="btn-primary px-6 py-2.5">
              Back to markets
            </Link>
            <button onClick={reset} className="btn-ghost px-6 py-2.5">
              Create another
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="mesh min-h-[100dvh]">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <p className="eyebrow">Create a market</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Put a price on your question
          </h1>
        </motion.div>

        {/* progress */}
        <div className="mt-10 flex max-w-2xl items-center gap-3">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 items-center gap-3">
              <button
                onClick={() => i < step && setStep(i)}
                disabled={i > step}
                className="flex items-center gap-2.5"
              >
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px] transition-all duration-500 ease-fluid",
                    i < step
                      ? "border-mint/40 bg-mint text-[#04140D]"
                      : i === step
                        ? "border-mint/40 bg-mint-ghost text-mint"
                        : "border-white/[0.1] text-ink-faint"
                  )}
                >
                  {i < step ? <Check className="h-3.5 w-3.5" strokeWidth={2} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-sm sm:block",
                    i === step ? "text-ink" : "text-ink-faint"
                  )}
                >
                  {s}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <span
                  className={cn(
                    "h-px flex-1 transition-colors duration-700",
                    i < step ? "bg-mint/40" : "bg-white/[0.08]"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* form */}
          <div className="bezel-lg self-start">
            <div className="bezel-core-lg p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div
                    key="s0"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="q" className="mono-label">
                        Prediction question
                      </label>
                      <button
                        onClick={runAI}
                        disabled={aiBusy || question.trim().length < 3}
                        className="btn-ghost gap-2 border-mint/25 bg-mint-ghost px-3.5 py-1.5 text-xs text-mint hover:border-mint/50 hover:bg-mint/[0.12]"
                      >
                        {aiBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                        {aiBusy ? "Improving…" : "Improve with AI"}
                      </button>
                    </div>
                    <textarea
                      id="q"
                      value={question}
                      onChange={(e) => {
                        setQuestion(e.target.value);
                        setAiNotes([]);
                      }}
                      rows={3}
                      placeholder="e.g. btc pump this year??"
                      className="field mt-3 resize-none text-base"
                    />
                    <p className="mt-2 text-xs text-ink-faint">
                      Vague is fine — the AI rewrites it into a clean,
                      resolvable yes/no question.
                    </p>

                    <AnimatePresence>
                      {aiNotes.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.4, ease: EASE }}
                          className="mt-3 flex flex-wrap gap-2"
                        >
                          {aiNotes.map((n) => (
                            <span
                              key={n}
                              className="chip border-mint/25 bg-mint-ghost normal-case tracking-normal text-mint"
                            >
                              <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                              {n}
                            </span>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <p className="mono-label mt-8">Category</p>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {CATS.map((c) => {
                        const Icon = CATEGORY_ICON[c];
                        const active = category === c;
                        return (
                          <button
                            key={c}
                            onClick={() => setCategory(c)}
                            className={cn(
                              "flex flex-col items-start gap-2.5 rounded-2xl border p-3.5 text-left transition-all duration-500 ease-fluid active:scale-[0.98]",
                              active
                                ? "border-mint/40 bg-mint-ghost"
                                : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.18]"
                            )}
                          >
                            <Icon
                              className={cn("h-4 w-4", active ? "text-mint" : "text-ink-faint")}
                              strokeWidth={1.5}
                            />
                            <span
                              className={cn(
                                "text-xs font-medium leading-tight",
                                active ? "text-ink" : "text-ink-dim"
                              )}
                            >
                              {CATEGORY_LABEL[c]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="s1"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <p className="mono-label">Outcomes</p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div>
                        <input
                          value={yesLabel}
                          onChange={(e) => setYesLabel(e.target.value)}
                          className="field border-mint/25 text-mint"
                          placeholder="Yes"
                        />
                        <p className="mt-1.5 text-center font-mono text-[10px] text-ink-faint">
                          settles at $1 if true
                        </p>
                      </div>
                      <div>
                        <input
                          value={noLabel}
                          onChange={(e) => setNoLabel(e.target.value)}
                          className="field border-rose/25 text-rose"
                          placeholder="No"
                        />
                        <p className="mt-1.5 text-center font-mono text-[10px] text-ink-faint">
                          settles at $1 if false
                        </p>
                      </div>
                    </div>

                    <label htmlFor="end" className="mono-label mt-8 block">
                      Market ends
                    </label>
                    <input
                      id="end"
                      type="date"
                      min={minDate}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="field mt-3 font-mono"
                    />

                    <label htmlFor="src" className="mono-label mt-8 block">
                      Resolution source
                    </label>
                    <input
                      id="src"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      placeholder="e.g. CoinGecko BTC/USD daily close"
                      className="field mt-3"
                    />
                    <p className="mt-2 text-xs leading-relaxed text-ink-faint">
                      Name the exact public data everyone will check. Ambiguous
                      sources are the #1 reason markets get disputed.
                    </p>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="s2"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <label htmlFor="liq" className="mono-label">
                      Starting liquidity
                    </label>
                    <div className="relative mt-3">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-faint">
                        $
                      </span>
                      <input
                        id="liq"
                        type="number"
                        min={100}
                        value={liquidity}
                        onChange={(e) => setLiquidity(e.target.value)}
                        className="field tnum pl-8 font-mono text-lg"
                      />
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      {[250, 500, 1000, 2500].map((v) => (
                        <button
                          key={v}
                          onClick={() => setLiquidity(String(v))}
                          className={cn(
                            "flex-1 rounded-xl border py-2 font-mono text-xs transition-all duration-300 active:scale-[0.97]",
                            liq === v
                              ? "border-mint/40 bg-mint-ghost text-mint"
                              : "border-white/[0.07] bg-white/[0.02] text-ink-dim hover:border-white/[0.16]"
                          )}
                        >
                          ${v.toLocaleString()}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-faint">
                      Minimum $100. Deeper liquidity means tighter spreads for
                      early traders — you earn a 1.0% creator fee on volume.
                    </p>

                    <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
                      <Summary label="Question" value={question || "—"} />
                      <Summary label="Category" value={CATEGORY_LABEL[category]} />
                      <Summary label="Outcomes" value={`${yesLabel} / ${noLabel}`} />
                      <Summary label="Ends" value={endDate ? fmtDate(endDate) : "—"} />
                      <Summary label="Source" value={source || "—"} />
                      <Summary label="Seed liquidity" value={fmtUSD(liq)} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* wizard controls */}
              <div className="mt-9 flex items-center justify-between border-t border-white/[0.06] pt-6">
                <button
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className={cn("btn-quiet px-4 py-2.5", step === 0 && "invisible")}
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                  Back
                </button>
                {step < 2 ? (
                  <button
                    onClick={() => setStep((s) => s + 1)}
                    disabled={!stepValid}
                    className="btn-primary group py-2.5 pl-6 pr-2"
                  >
                    Continue
                    <span className="icon-orb group-hover:-translate-y-px group-hover:translate-x-1">
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={submit}
                    disabled={!stepValid}
                    className="btn-primary group py-2.5 pl-6 pr-2"
                  >
                    Create market
                    <span className="icon-orb group-hover:-translate-y-px group-hover:translate-x-1">
                      <Check className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* live preview */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="mono-label mb-3">Live preview</p>
            <MarketCard market={preview} flat />
            <p className="mt-4 text-xs leading-relaxed text-ink-faint">
              New markets open at 50¢ / 50¢. Prices move as soon as the first
              trades land.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6">
      <span className="shrink-0 text-xs text-ink-faint">{label}</span>
      <span className="truncate text-right text-xs text-ink" title={value}>
        {value}
      </span>
    </div>
  );
}
