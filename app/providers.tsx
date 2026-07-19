"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { EASE } from "@/lib/utils";

/* ---------------- wallet ---------------- */

interface WalletState {
  connected: boolean;
  address: string | null;
  walletName: string | null;
  modalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  connect: (walletName: string) => void;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState | null>(null);

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <Providers>");
  return ctx;
}

/* ---------------- toasts ---------------- */

interface Toast {
  id: number;
  message: string;
  tone: "success" | "info";
}

const ToastContext = createContext<{ push: (message: string, tone?: Toast["tone"]) => void } | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <Providers>");
  return ctx;
}

/* ---------------- provider ---------------- */

export function Providers({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const push = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  }, []);

  const connect = useCallback(
    (name: string) => {
      setConnected(true);
      setAddress("0x7F3a…9C2E");
      setWalletName(name);
      setModalOpen(false);
      push(`${name} connected`);
    },
    [push]
  );

  const disconnect = useCallback(() => {
    setConnected(false);
    setAddress(null);
    setWalletName(null);
    push("Wallet disconnected", "info");
  }, [push]);

  const wallet = useMemo<WalletState>(
    () => ({
      connected,
      address,
      walletName,
      modalOpen,
      openModal: () => setModalOpen(true),
      closeModal: () => setModalOpen(false),
      connect,
      disconnect,
    }),
    [connected, address, walletName, modalOpen, connect, disconnect]
  );

  return (
    <WalletContext.Provider value={wallet}>
      <ToastContext.Provider value={{ push }}>
        {children}
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-overlay/90 py-2.5 pl-3.5 pr-5 shadow-float backdrop-blur-xl"
              >
                {t.tone === "success" ? (
                  <CheckCircle2 className="h-4 w-4 text-mint" strokeWidth={1.5} />
                ) : (
                  <Info className="h-4 w-4 text-ink-dim" strokeWidth={1.5} />
                )}
                <span className="text-sm text-ink">{t.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </WalletContext.Provider>
  );
}
