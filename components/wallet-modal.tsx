"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useWallet } from "@/app/providers";
import { EASE } from "@/lib/utils";

const WALLETS = [
  { name: "MetaMask", letter: "M", color: "#F6851B" },
  { name: "Phantom", letter: "P", color: "#AB9FF2" },
  { name: "Rabby", letter: "R", color: "#7084FF" },
  { name: "Coinbase Wallet", letter: "C", color: "#0052FF" },
  { name: "WalletConnect", letter: "W", color: "#3B99FC" },
];

export function WalletModal() {
  const { modalOpen, closeModal, connect } = useWallet();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) setPending(null);
  }, [modalOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
    if (modalOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, closeModal]);

  const pick = (name: string) => {
    if (pending) return;
    setPending(name);
    setTimeout(() => connect(name), 950);
  };

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 backdrop-blur-md sm:items-center"
          onClick={closeModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.55, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="bezel-lg w-full max-w-sm"
          >
            <div className="bezel-core-lg p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.01em]">Connect a wallet</h2>
                  <p className="mt-1 text-sm text-ink-dim">
                    Pick a wallet to start trading.
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  aria-label="Close"
                  className="btn-quiet -mr-1.5 -mt-1 h-9 w-9 rounded-full"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                {WALLETS.map((w) => (
                  <button
                    key={w.name}
                    onClick={() => pick(w.name)}
                    disabled={!!pending && pending !== w.name}
                    className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 text-left transition-all duration-500 ease-fluid hover:border-white/[0.16] hover:bg-white/[0.05] active:scale-[0.99] disabled:opacity-40"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl font-mono text-sm font-semibold text-white shadow-inner-hairline"
                      style={{ backgroundColor: `${w.color}26`, color: w.color }}
                    >
                      {w.letter}
                    </span>
                    <span className="flex-1 text-sm font-medium">{w.name}</span>
                    {pending === w.name ? (
                      <Loader2 className="h-4 w-4 animate-spin text-mint" strokeWidth={1.5} />
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        Connect
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                <ShieldCheck className="h-4 w-4 shrink-0 text-mint" strokeWidth={1.5} />
                <p className="text-xs leading-relaxed text-ink-dim">
                  Demo environment — connecting simulates a session. No real
                  transactions are signed.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
