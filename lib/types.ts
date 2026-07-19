export type Category = "crypto" | "stocks" | "economy" | "robinhood-chain";

export type Side = "YES" | "NO";

export interface PricePoint {
  t: string; // label, e.g. "Jun 12"
  p: number; // YES probability, 0–100
}

export interface Trade {
  id: string;
  user: string;
  side: Side;
  shares: number;
  price: number; // cents, 1–99
  ago: string; // "2m ago"
}

export interface Comment {
  id: string;
  user: string;
  ago: string;
  text: string;
  likes: number;
}

export interface Market {
  id: string;
  question: string;
  category: Category;
  yes: number; // YES probability, 0–100
  change24h: number; // percentage-point move
  volume: number; // USD
  liquidity: number; // USD
  endsAt: string; // ISO date
  createdAt: string; // ISO date
  featured?: boolean;
  trending?: boolean;
  ticker: string; // short label for the tape, e.g. "BTC $150K"
  description: string;
  resolutionSource: string;
  resolutionRules: string;
  history: PricePoint[];
  trades: Trade[];
  comments: Comment[];
}

export interface Position {
  marketId: string;
  side: Side;
  shares: number;
  avgPrice: number; // dollars per share, 0–1
}

export interface ResolvedPosition {
  id: string;
  question: string;
  side: Side;
  shares: number;
  result: "won" | "lost";
  payout: number; // USD, 0 if lost
  resolvedOn: string;
  claimed: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  address: string;
  pnl: number;
  volume: number;
  winRate: number; // 0–100
  markets: number;
}

export type LeaderboardPeriod = "day" | "week" | "month" | "all";
