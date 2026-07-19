import { clsx, type ClassValue } from "clsx";
import type { Category } from "./types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/* ---------- formatting ---------- */

export function fmtUSD(n: number, opts?: { compact?: boolean }) {
  if (opts?.compact) {
    if (Math.abs(n) >= 1_000_000)
      return `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
    if (Math.abs(n) >= 1_000) return `$${(n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1)}K`;
  }
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
  });
}

export function fmtCents(prob: number) {
  return `${Math.round(prob)}¢`;
}

export function fmtNum(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export function fmtSigned(n: number, unit = "") {
  const s = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${s}${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 1 })}${unit}`;
}

export function fmtDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function timeLeft(iso: string) {
  const diff = new Date(iso + "T23:59:59").getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / 86_400_000);
  if (days >= 60) return `${Math.floor(days / 30)}mo left`;
  if (days >= 1) return `${days}d left`;
  const hours = Math.floor(diff / 3_600_000);
  return `${Math.max(hours, 1)}h left`;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  crypto: "Crypto",
  stocks: "Stocks",
  economy: "Economy",
  "robinhood-chain": "Robinhood Chain",
};

/* ---------- trade math ---------- */

export function quote(amount: number, priceCents: number) {
  const price = priceCents / 100;
  if (amount <= 0 || price <= 0) return { shares: 0, payout: 0, profit: 0, roi: 0 };
  const shares = amount / price;
  const payout = shares; // winning shares settle at $1
  const profit = payout - amount;
  const roi = (profit / amount) * 100;
  return { shares, payout, profit, roi };
}

/* ---------- motion presets ---------- */

export const EASE = [0.32, 0.72, 0, 1] as const;

export const fadeUp = {
  initial: { opacity: 0, y: 22, filter: "blur(6px)" },
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: EASE },
};

export const fadeUpChild = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.7, ease: EASE, delay: 0.06 * i },
});

/* ---------- AI question improver (demo stub) ---------- */
/* Local heuristic — swap for a real LLM endpoint in production. */

const DEFAULT_SOURCE: Record<Category, string> = {
  crypto: "CoinGecko daily close (UTC)",
  stocks: "Official exchange closing price",
  economy: "Official government data release",
  "robinhood-chain": "DefiLlama / official Robinhood Chain metrics",
};

export function improveQuestion(
  raw: string,
  category: Category,
  endDate?: string,
  source?: string
): { question: string; source: string; notes: string[] } {
  const notes: string[] = [];
  let q = raw.trim().replace(/\s+/g, " ");
  if (!q) return { question: "", source: source ?? "", notes };

  q = q.replace(/[.!?]+$/g, "");

  const vagueSwaps: Array<[RegExp, string, string]> = [
    [/\bgo to the moon\b|\bmoon\b/i, "gain more than 50%", "Replaced vague slang with a measurable move"],
    [/\bpump\b/i, "gain more than 25%", "Replaced vague slang with a measurable move"],
    [/\bdump\b|\bcrash\b/i, "drop more than 30%", "Replaced vague slang with a measurable move"],
    [/\bgo (up|higher)\b/i, "close higher than today's price", "Made the outcome measurable"],
    [/\bgo (down|lower)\b/i, "close lower than today's price", "Made the outcome measurable"],
    [/\bdo well\b|\bsucceed\b/i, "hit its stated target", "Made the outcome measurable"],
  ];
  for (const [re, replacement, note] of vagueSwaps) {
    if (re.test(q)) {
      q = q.replace(re, replacement);
      if (!notes.includes(note)) notes.push(note);
    }
  }

  q = q.replace(/\b(soon|eventually|sometime)\b/gi, "").replace(/\s+/g, " ").trim();

  if (!/^will\b/i.test(q)) {
    q = "Will " + q.charAt(0).toLowerCase() + q.slice(1);
    notes.push("Framed as a yes/no question");
  }
  q = q.charAt(0).toUpperCase() + q.slice(1);

  const hasDeadline =
    /\b(20\d{2}|q[1-4]|january|february|march|april|may|june|july|august|september|october|november|december|this (year|month|quarter|week)|next (year|month|quarter|week)|by |before |within )\b/i.test(
      q
    );
  if (!hasDeadline && endDate) {
    q += ` by ${fmtDate(endDate)}`;
    notes.push("Added an explicit deadline");
  }

  if (!q.endsWith("?")) q += "?";

  let outSource = source?.trim() ?? "";
  if (!outSource) {
    outSource = DEFAULT_SOURCE[category];
    notes.push("Suggested a resolution source");
  }

  if (notes.length === 0) notes.push("Tightened wording — already well-formed");

  return { question: q, source: outSource, notes };
}
