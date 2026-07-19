"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Copy, LogOut, Plus, Search, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useToast, useWallet } from "@/app/providers";
import { Logo, LogoMark } from "@/components/logo";
import { EASE, cn } from "@/lib/utils";

const LINKS = [
  { href: "/markets", label: "Markets" },
  { href: "/markets?sort=trending", label: "Trending", match: "__never" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/portfolio", label: "Portfolio" },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { connected, address, openModal, disconnect } = useWallet();
  const { push } = useToast();

  const [open, setOpen] = useState(false); // mobile overlay
  const [menu, setMenu] = useState(false); // wallet dropdown
  const [q, setQ] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const submitSearch = (value: string) => {
    const term = value.trim();
    setOpen(false);
    setQ("");
    router.push(term ? `/markets?q=${encodeURIComponent(term)}` : "/markets");
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText("0x7F3a4c91b2e08d5f6a17c3b9d40e82f19C2E");
      push("Address copied");
    } catch {
      push("Copy not available", "info");
    }
    setMenu(false);
  };

  const isActive = (l: (typeof LINKS)[number]) =>
    l.match !== "__never" && pathname === l.href;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
        <nav className="flex w-full max-w-6xl items-center gap-2 rounded-full border border-white/[0.08] bg-base/70 py-2 pl-4 pr-2 shadow-float backdrop-blur-xl sm:pl-5">
          <Link href="/" aria-label="FutureCast home" className="shrink-0">
            <Logo className="hidden sm:inline-flex" />
            <LogoMark className="sm:hidden" />
          </Link>

          <div className="mx-2 hidden h-5 w-px bg-white/[0.08] lg:block" />

          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm transition-all duration-500 ease-fluid",
                  isActive(l)
                    ? "bg-white/[0.07] text-ink"
                    : "text-ink-dim hover:bg-white/[0.04] hover:text-ink"
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="ml-auto hidden items-center lg:flex">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(q);
              }}
              className="group relative mr-2"
            >
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint transition-colors group-focus-within:text-mint"
                strokeWidth={1.5}
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search markets"
                className="w-44 rounded-full border border-white/[0.08] bg-white/[0.03] py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-all duration-500 ease-fluid focus:w-56 focus:border-mint/40 focus:ring-4 focus:ring-mint/[0.06]"
              />
            </form>

            <Link href="/create" className="btn-ghost mr-2 px-4 py-2">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Create market
            </Link>
          </div>

          <div className="ml-auto lg:ml-0" ref={menuRef}>
            {connected ? (
              <div className="relative">
                <button
                  onClick={() => setMenu((v) => !v)}
                  className="btn-ghost gap-2 py-2 pl-3 pr-3.5"
                >
                  <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-mint" />
                  <span className="font-mono text-xs tracking-tight">{address}</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-ink-faint transition-transform duration-500 ease-fluid",
                      menu && "rotate-180"
                    )}
                    strokeWidth={1.5}
                  />
                </button>
                <AnimatePresence>
                  {menu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="absolute right-0 top-[calc(100%+10px)] w-56 overflow-hidden rounded-3xl border border-white/[0.09] bg-overlay/95 p-1.5 shadow-float backdrop-blur-xl"
                    >
                      <div className="px-3.5 pb-2 pt-3">
                        <p className="mono-label">Demo balance</p>
                        <p className="tnum mt-1 font-mono text-lg font-medium text-ink">$6,214.50</p>
                      </div>
                      <div className="mx-2 h-px bg-white/[0.07]" />
                      <button
                        onClick={copyAddress}
                        className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm text-ink-dim transition-colors hover:bg-white/[0.05] hover:text-ink"
                      >
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.5} /> Copy address
                      </button>
                      <Link
                        href="/portfolio"
                        onClick={() => setMenu(false)}
                        className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm text-ink-dim transition-colors hover:bg-white/[0.05] hover:text-ink"
                      >
                        <Wallet className="h-3.5 w-3.5" strokeWidth={1.5} /> View portfolio
                      </Link>
                      <button
                        onClick={() => {
                          setMenu(false);
                          disconnect();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm text-rose transition-colors hover:bg-rose-ghost"
                      >
                        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} /> Disconnect
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button onClick={openModal} className="btn-primary py-2 pl-4 pr-1.5">
                <span className="hidden sm:inline">Connect wallet</span>
                <span className="sm:hidden">Connect</span>
                <span className="icon-orb h-7 w-7 bg-black/15">
                  <Wallet className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
              </button>
            )}
          </div>

          {/* hamburger */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] lg:hidden"
          >
            <span
              className={cn(
                "absolute h-px w-4 bg-ink transition-all duration-500 ease-fluid",
                open ? "rotate-45" : "-translate-y-[3.5px]"
              )}
            />
            <span
              className={cn(
                "absolute h-px w-4 bg-ink transition-all duration-500 ease-fluid",
                open ? "-rotate-45" : "translate-y-[3.5px]"
              )}
            />
          </button>
        </nav>
      </header>

      {/* mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col bg-base/95 px-6 pb-10 pt-28 backdrop-blur-3xl lg:hidden"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(q);
              }}
              className="relative"
            >
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                strokeWidth={1.5}
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search markets"
                className="field rounded-full pl-11"
              />
            </form>

            <div className="mt-8 flex flex-col gap-1">
              {[...LINKS, { href: "/create", label: "Create market", match: undefined }].map(
                (l, i) => (
                  <motion.div
                    key={l.label}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.08 + i * 0.06 }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="block py-3 text-3xl font-medium tracking-[-0.02em] text-ink transition-colors hover:text-mint"
                    >
                      {l.label}
                    </Link>
                  </motion.div>
                )
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.44 }}
              className="mt-auto"
            >
              {connected ? (
                <button onClick={disconnect} className="btn-ghost w-full py-3.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                  {address} · Disconnect
                </button>
              ) : (
                <button
                  onClick={() => {
                    setOpen(false);
                    openModal();
                  }}
                  className="btn-primary w-full py-3.5"
                >
                  Connect wallet
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
