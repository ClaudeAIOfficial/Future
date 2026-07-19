import Link from "next/link";
import { Logo } from "@/components/logo";

const PRODUCT = [
  { href: "/markets", label: "Markets" },
  { href: "/markets?sort=trending", label: "Trending" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/create", label: "Create a market" },
];

const COMMUNITY = [
  { href: "https://x.com", label: "X / Twitter" },
  { href: "https://discord.com", label: "Discord" },
  { href: "https://github.com", label: "GitHub" },
];

export function Footer() {
  return (
    <footer className="mt-28 border-t border-white/[0.06]">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-dim">
            Trade what happens next. Prediction markets for stocks, crypto, and
            onchain events.
          </p>
          <p className="mt-6 max-w-sm text-xs leading-relaxed text-ink-faint">
            FutureCast is a demo build. Prices, volumes, and balances are
            simulated. Nothing here is financial advice.
          </p>
        </div>

        <div>
          <p className="mono-label">Product</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {PRODUCT.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className="text-sm text-ink-dim transition-colors hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mono-label">Community</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {COMMUNITY.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-ink-dim transition-colors hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.05]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-5 py-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] text-ink-faint">
            © 2026 FutureCast Labs
          </p>
          <p className="font-mono text-[11px] text-ink-faint">
            Winning shares settle at $1 · Losing shares settle at $0
          </p>
        </div>
      </div>
    </footer>
  );
}
