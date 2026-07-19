import type {
  Category,
  Comment,
  LeaderboardEntry,
  LeaderboardPeriod,
  Market,
  Position,
  PricePoint,
  ResolvedPosition,
  Trade,
} from "./types";

/* Deterministic PRNG so server + client render identical data (no hydration drift). */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DATA_END = new Date("2026-07-19T00:00:00Z").getTime();
const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function label(ts: number) {
  const d = new Date(ts);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function genHistory(seed: string, start: number, end: number, points = 32): PricePoint[] {
  const rng = mulberry32(hashSeed(seed));
  const out: PricePoint[] = [];
  let p = start;
  for (let i = 0; i < points; i++) {
    const t = DATA_END - (points - 1 - i) * 3 * DAY;
    const drift = ((end - p) / (points - i)) * 1.15;
    const noise = (rng() - 0.5) * 7;
    p = Math.min(96, Math.max(4, p + drift + noise));
    out.push({ t: label(t), p: Math.round(p * 10) / 10 });
  }
  out[out.length - 1] = { ...out[out.length - 1], p: end };
  return out;
}

const TRADER_POOL = [
  "0x7f3a…9c2e", "vol_smile", "hoodwatcher", "0x41be…08d1", "clara.eth",
  "perpsdegen", "trench_kb", "0x9a02…77f4", "yield_andy", "basisqueen",
  "0xc5d1…3aa9", "satoshi_jr", "macro_mia", "0x2e6f…b1c7", "deltaneutral",
];

const AGO = ["1m ago", "4m ago", "11m ago", "26m ago", "48m ago", "1h ago", "2h ago", "3h ago", "5h ago"];

function genTrades(seed: string, yes: number, count = 9): Trade[] {
  const rng = mulberry32(hashSeed(seed + ":trades"));
  const out: Trade[] = [];
  for (let i = 0; i < count; i++) {
    const side = rng() > 0.5 ? "YES" : "NO";
    const base = side === "YES" ? yes : 100 - yes;
    const price = Math.min(97, Math.max(3, Math.round(base + (rng() - 0.5) * 6)));
    const shares = Math.round((20 + rng() * 2400) / 5) * 5;
    out.push({
      id: `${seed}-t${i}`,
      user: TRADER_POOL[Math.floor(rng() * TRADER_POOL.length)],
      side,
      shares,
      price,
      ago: AGO[i],
    });
  }
  return out;
}

const COMMENT_POOL: Array<{ user: string; text: string }> = [
  { user: "macro_mia", text: "Order flow has been one-directional all week. The market is underpricing the base case here." },
  { user: "deltaneutral", text: "I'm market-making both sides of this one. Spread has tightened a lot since Monday — good sign for liquidity." },
  { user: "trench_kb", text: "Resolution source is clean and unambiguous. That alone makes this tradeable for size." },
  { user: "yield_andy", text: "Compare this to the related markets in the category — there's a consistency arb if you squint." },
  { user: "0x9a02…77f4", text: "Took the other side at these levels. Risk/reward flips hard above 70¢." },
  { user: "basisqueen", text: "Volume spike this morning looks like one whale, not broad conviction. Fade it." },
];

function genComments(seed: string, count = 3): Comment[] {
  const rng = mulberry32(hashSeed(seed + ":comments"));
  const start = Math.floor(rng() * COMMENT_POOL.length);
  const agos = ["2h ago", "7h ago", "1d ago", "2d ago"];
  return Array.from({ length: count }, (_, i) => {
    const c = COMMENT_POOL[(start + i) % COMMENT_POOL.length];
    return {
      id: `${seed}-c${i}`,
      user: c.user,
      ago: agos[i % agos.length],
      text: c.text,
      likes: Math.floor(rng() * 40) + 2,
    };
  });
}

interface Def {
  id: string;
  question: string;
  category: Category;
  yes: number;
  change24h: number;
  volume: number;
  liquidity: number;
  endsAt: string;
  createdAt: string;
  featured?: boolean;
  trending?: boolean;
  ticker: string;
  startProb: number;
  description: string;
  resolutionSource: string;
  resolutionRules: string;
  comments?: Comment[];
}

const DEFS: Def[] = [
  {
    id: "btc-150k",
    question: "Will Bitcoin reach $150,000 this year?",
    category: "crypto",
    yes: 34,
    change24h: 2.4,
    volume: 4_820_000,
    liquidity: 612_000,
    endsAt: "2026-12-31",
    createdAt: "2026-01-04",
    featured: true,
    trending: true,
    ticker: "BTC $150K",
    startProb: 52,
    description:
      "Resolves YES if the price of Bitcoin (BTC/USD) trades at or above $150,000 at any point before the end of 2026. A single verified print on the reference index is sufficient.",
    resolutionSource: "CoinGecko BTC/USD index",
    resolutionRules:
      "Resolves YES if BTC/USD reaches or exceeds $150,000.00 on the CoinGecko index at any time between market creation and Dec 31, 2026, 23:59 UTC. Otherwise resolves NO. Exchange-specific wicks that do not register on the index do not count.",
    comments: [
      { id: "b1", user: "satoshi_jr", ago: "3h ago", text: "Halving-cycle math says this is live into Q4. 34¢ feels cheap if ETF inflows pick back up.", likes: 41 },
      { id: "b2", user: "macro_mia", ago: "9h ago", text: "Counterpoint: dollar strength has capped every rally this year. I'm short YES until DXY breaks down.", likes: 27 },
      { id: "b3", user: "0x7f3a…9c2e", ago: "1d ago", text: "The index-print rule matters here — remember the March wick only hit on two venues and wouldn't have counted.", likes: 18 },
    ],
  },
  {
    id: "nvda-200",
    question: "Will NVDA close above $200 next month?",
    category: "stocks",
    yes: 41,
    change24h: -1.2,
    volume: 2_140_000,
    liquidity: 388_000,
    endsAt: "2026-08-31",
    createdAt: "2026-06-20",
    featured: true,
    ticker: "NVDA $200",
    startProb: 33,
    description:
      "Resolves YES if NVIDIA (NASDAQ: NVDA) records an official daily closing price above $200.00 on any trading day in August 2026.",
    resolutionSource: "NASDAQ official closing price",
    resolutionRules:
      "Resolves YES if NVDA's official NASDAQ closing price exceeds $200.00 on any trading day from Aug 1 to Aug 31, 2026. Intraday prices do not count. Adjusts automatically for any split announced before resolution.",
    comments: [
      { id: "n1", user: "vol_smile", ago: "1h ago", text: "Earnings land Aug 26 — this is basically a vol bet on one print. Options market implies a ±9% move.", likes: 22 },
      { id: "n2", user: "deltaneutral", ago: "6h ago", text: "Closing-price rule means the earnings gap has to hold into the bell. That's worth a few cents of discount.", likes: 14 },
    ],
  },
  {
    id: "rh-1b-tvl",
    question: "Will Robinhood Chain reach $1 billion TVL?",
    category: "robinhood-chain",
    yes: 58,
    change24h: 5.1,
    volume: 1_960_000,
    liquidity: 341_000,
    endsAt: "2026-12-31",
    createdAt: "2026-02-11",
    featured: true,
    trending: true,
    ticker: "HOOD TVL $1B",
    startProb: 31,
    description:
      "Resolves YES if total value locked across all Robinhood Chain protocols reaches $1,000,000,000 before the end of 2026, per DefiLlama's chain-level TVL page.",
    resolutionSource: "DefiLlama — Robinhood Chain TVL",
    resolutionRules:
      "Resolves YES if DefiLlama reports Robinhood Chain TVL at or above $1B at any daily snapshot before Dec 31, 2026, 23:59 UTC. Double-counted bridged assets follow DefiLlama's default methodology. Otherwise resolves NO.",
    comments: [
      { id: "r1", user: "hoodwatcher", ago: "2h ago", text: "Tokenized-equity vaults alone added ~$140M since June. The slope on this chart is doing the arguing for me.", likes: 36 },
      { id: "r2", user: "trench_kb", ago: "12h ago", text: "Careful — a chunk of current TVL is incentivized. If emissions taper in Q4 this stalls near $800M.", likes: 21 },
      { id: "r3", user: "clara.eth", ago: "1d ago", text: "DefiLlama methodology note is key: bridged USDC counts once. That's the right way to score it.", likes: 12 },
    ],
  },
  {
    id: "eth-ath",
    question: "Will Ethereum reach a new all-time high?",
    category: "crypto",
    yes: 62,
    change24h: 3.3,
    volume: 3_410_000,
    liquidity: 502_000,
    endsAt: "2026-12-31",
    createdAt: "2026-01-04",
    featured: true,
    trending: true,
    ticker: "ETH ATH",
    startProb: 44,
    description:
      "Resolves YES if ETH/USD sets a new all-time high — trading above its previous record on the reference index — at any point before the end of 2026.",
    resolutionSource: "CoinGecko ETH/USD index",
    resolutionRules:
      "Resolves YES if the CoinGecko ETH/USD index prints strictly above its prior all-time-high value at any time before Dec 31, 2026, 23:59 UTC. The prior ATH is the highest value recorded on the index before market creation. Otherwise resolves NO.",
  },
  {
    id: "fed-sept-cut",
    question: "Will the Fed cut rates in September?",
    category: "economy",
    yes: 71,
    change24h: 1.8,
    volume: 2_890_000,
    liquidity: 455_000,
    endsAt: "2026-09-16",
    createdAt: "2026-05-02",
    trending: true,
    ticker: "FED CUT SEP",
    startProb: 48,
    description:
      "Resolves YES if the FOMC lowers the target federal funds rate range at its September 2026 meeting.",
    resolutionSource: "Federal Reserve FOMC statement",
    resolutionRules:
      "Resolves YES if the official FOMC statement released at the September 2026 meeting announces a reduction of the federal funds target range by any increment. An inter-meeting cut before the September decision also resolves YES. Otherwise resolves NO.",
  },
  {
    id: "sol-300",
    question: "Will Solana trade above $300 this year?",
    category: "crypto",
    yes: 47,
    change24h: -2.6,
    volume: 1_480_000,
    liquidity: 236_000,
    endsAt: "2026-12-31",
    createdAt: "2026-01-10",
    ticker: "SOL $300",
    startProb: 55,
    description:
      "Resolves YES if SOL/USD trades at or above $300 on the reference index at any point before the end of 2026.",
    resolutionSource: "CoinGecko SOL/USD index",
    resolutionRules:
      "Resolves YES if the CoinGecko SOL/USD index reaches or exceeds $300.00 at any time before Dec 31, 2026, 23:59 UTC. Otherwise resolves NO.",
  },
  {
    id: "spx-7000",
    question: "Will the S&P 500 close above 7,000 this year?",
    category: "stocks",
    yes: 55,
    change24h: 0.6,
    volume: 1_720_000,
    liquidity: 310_000,
    endsAt: "2026-12-31",
    createdAt: "2026-02-01",
    ticker: "SPX 7,000",
    startProb: 38,
    description:
      "Resolves YES if the S&P 500 index records an official daily close above 7,000 points on any trading day in 2026.",
    resolutionSource: "S&P Dow Jones Indices official close",
    resolutionRules:
      "Resolves YES if the official S&P 500 closing value exceeds 7,000.00 on any U.S. trading day before Dec 31, 2026. Intraday highs do not count. Otherwise resolves NO.",
  },
  {
    id: "cpi-under-3",
    question: "Will July CPI come in below 3.0% YoY?",
    category: "economy",
    yes: 66,
    change24h: 4.0,
    volume: 940_000,
    liquidity: 172_000,
    endsAt: "2026-08-12",
    createdAt: "2026-07-01",
    trending: true,
    ticker: "CPI <3.0%",
    startProb: 51,
    description:
      "Resolves YES if headline U.S. CPI for July 2026 prints below 3.0% year-over-year in the initial BLS release.",
    resolutionSource: "U.S. Bureau of Labor Statistics release",
    resolutionRules:
      "Resolves YES if the initial BLS release for July 2026 headline CPI (all items, YoY, unadjusted) is strictly below 3.0%. Subsequent revisions are ignored. Otherwise resolves NO.",
  },
  {
    id: "hood-ath",
    question: "Will HOOD stock hit a new all-time high this quarter?",
    category: "stocks",
    yes: 44,
    change24h: 1.1,
    volume: 860_000,
    liquidity: 149_000,
    endsAt: "2026-09-30",
    createdAt: "2026-07-02",
    ticker: "HOOD ATH",
    startProb: 39,
    description:
      "Resolves YES if Robinhood Markets (NASDAQ: HOOD) trades above its prior all-time-high price at any point during Q3 2026.",
    resolutionSource: "NASDAQ intraday prints",
    resolutionRules:
      "Resolves YES if HOOD trades strictly above its previous all-time-high intraday price on NASDAQ at any time between Jul 1 and Sep 30, 2026. Otherwise resolves NO.",
  },
  {
    id: "rh-1m-wallets",
    question: "Will Robinhood Chain surpass 1M active wallets by October?",
    category: "robinhood-chain",
    yes: 49,
    change24h: -0.8,
    volume: 720_000,
    liquidity: 128_000,
    endsAt: "2026-10-31",
    createdAt: "2026-04-14",
    ticker: "HOOD 1M WALLETS",
    startProb: 36,
    description:
      "Resolves YES if Robinhood Chain records more than 1,000,000 monthly active wallets in any calendar month ending on or before October 2026.",
    resolutionSource: "Official Robinhood Chain metrics / Dune dashboard",
    resolutionRules:
      "Resolves YES if the official Robinhood Chain metrics page (or the canonical community Dune dashboard, if official data is unavailable) reports over 1,000,000 monthly active wallets for any month through October 2026. Otherwise resolves NO.",
  },
  {
    id: "rh-meme-100m",
    question: "Will a Robinhood Chain memecoin reach $100M market cap this year?",
    category: "robinhood-chain",
    yes: 27,
    change24h: 6.2,
    volume: 1_120_000,
    liquidity: 164_000,
    endsAt: "2026-12-31",
    createdAt: "2026-03-08",
    trending: true,
    ticker: "HOOD MEME $100M",
    startProb: 12,
    description:
      "Resolves YES if any memecoin launched natively on Robinhood Chain reaches a circulating market cap of $100M before the end of 2026.",
    resolutionSource: "CoinGecko / DEX analytics circulating cap",
    resolutionRules:
      "Resolves YES if any token that (a) launched natively on Robinhood Chain and (b) is classified as a memecoin by CoinGecko reaches a circulating market capitalization of $100,000,000 or more before Dec 31, 2026, 23:59 UTC. Fully-diluted valuation does not count. Otherwise resolves NO.",
  },
  {
    id: "rh-tokenized-500m",
    question: "Will tokenized stock volume on Robinhood Chain top $500M in a month?",
    category: "robinhood-chain",
    yes: 52,
    change24h: 2.9,
    volume: 640_000,
    liquidity: 117_000,
    endsAt: "2026-12-31",
    createdAt: "2026-05-20",
    ticker: "RWA VOL $500M",
    startProb: 29,
    description:
      "Resolves YES if monthly trading volume of tokenized equities on Robinhood Chain exceeds $500M in any calendar month of 2026.",
    resolutionSource: "Official Robinhood Chain RWA volume report",
    resolutionRules:
      "Resolves YES if officially reported monthly tokenized-equity trading volume on Robinhood Chain exceeds $500,000,000 for any calendar month ending in 2026. Wash-trading adjustments follow the reporting source's methodology. Otherwise resolves NO.",
  },
  {
    id: "tsla-q3-500k",
    question: "Will Tesla deliver over 500,000 vehicles in Q3?",
    category: "stocks",
    yes: 38,
    change24h: -1.9,
    volume: 780_000,
    liquidity: 141_000,
    endsAt: "2026-10-05",
    createdAt: "2026-06-28",
    ticker: "TSLA 500K",
    startProb: 45,
    description:
      "Resolves YES if Tesla's official Q3 2026 delivery report states more than 500,000 total vehicle deliveries.",
    resolutionSource: "Tesla Q3 2026 delivery press release",
    resolutionRules:
      "Resolves YES if Tesla's official Q3 2026 delivery announcement reports total deliveries strictly greater than 500,000 vehicles. Production numbers do not count. Otherwise resolves NO.",
  },
  {
    id: "us-recession-2026",
    question: "Will the US enter a recession in 2026?",
    category: "economy",
    yes: 18,
    change24h: -0.5,
    volume: 1_310_000,
    liquidity: 244_000,
    endsAt: "2026-12-31",
    createdAt: "2026-01-06",
    ticker: "US RECESSION",
    startProb: 27,
    description:
      "Resolves YES if the NBER declares that a U.S. recession began during calendar year 2026, or if two consecutive quarters of negative real GDP growth are recorded within 2026.",
    resolutionSource: "NBER declaration / BEA GDP releases",
    resolutionRules:
      "Resolves YES if (a) the NBER Business Cycle Dating Committee announces a recession start date within 2026, or (b) BEA advance estimates show negative real GDP growth for two consecutive quarters fully inside 2026. Either condition may resolve the market after year-end once data is available.",
  },
  {
    id: "doge-1",
    question: "Will Dogecoin reach $1 this year?",
    category: "crypto",
    yes: 12,
    change24h: 0.4,
    volume: 560_000,
    liquidity: 96_000,
    endsAt: "2026-12-31",
    createdAt: "2026-01-15",
    ticker: "DOGE $1",
    startProb: 19,
    description:
      "Resolves YES if DOGE/USD trades at or above $1.00 on the reference index at any point before the end of 2026.",
    resolutionSource: "CoinGecko DOGE/USD index",
    resolutionRules:
      "Resolves YES if the CoinGecko DOGE/USD index reaches or exceeds $1.00 at any time before Dec 31, 2026, 23:59 UTC. Otherwise resolves NO.",
  },
];

export const MARKETS: Market[] = DEFS.map((d) => ({
  ...d,
  history: genHistory(d.id, d.startProb, d.yes),
  trades: genTrades(d.id, d.yes),
  comments: d.comments ?? genComments(d.id),
}));

export function getMarket(id: string) {
  return MARKETS.find((m) => m.id === id);
}

export function relatedMarkets(id: string, n = 3) {
  const m = getMarket(id);
  if (!m) return [];
  return MARKETS.filter((x) => x.id !== id && x.category === m.category)
    .sort((a, b) => b.volume - a.volume)
    .slice(0, n);
}

export const SITE_STATS = {
  volume: 128_400_000,
  markets: 1_240,
  traders: 58_300,
  paidOut: 41_700_000,
};

/* ---------- leaderboard ---------- */

const LB_BASE: Array<Omit<LeaderboardEntry, "rank">> = [
  { name: "vol_smile", address: "0x8c1d…41af", pnl: 284_310, volume: 3_920_000, winRate: 71, markets: 214 },
  { name: "macro_mia", address: "0x77e2…0b9c", pnl: 241_875, volume: 5_140_000, winRate: 64, markets: 402 },
  { name: "deltaneutral", address: "0x19f4…c2d8", pnl: 198_540, volume: 8_610_000, winRate: 58, markets: 771 },
  { name: "hoodwatcher", address: "0x3ab9…77e0", pnl: 172_030, volume: 2_260_000, winRate: 69, markets: 188 },
  { name: "basisqueen", address: "0x52c7…9d13", pnl: 149_760, volume: 4_480_000, winRate: 61, markets: 356 },
  { name: "trench_kb", address: "0xe80a…5b6f", pnl: 121_495, volume: 1_890_000, winRate: 66, markets: 240 },
  { name: "satoshi_jr", address: "0x6f2e…aa41", pnl: 104_210, volume: 2_730_000, winRate: 57, markets: 305 },
  { name: "clara.eth", address: "0xb4d0…218c", pnl: 92_684, volume: 1_410_000, winRate: 72, markets: 129 },
  { name: "perpsdegen", address: "0x0d5c…f7e3", pnl: 81_920, volume: 6_050_000, winRate: 52, markets: 918 },
  { name: "yield_andy", address: "0x9e77…30b2", pnl: 74_455, volume: 1_120_000, winRate: 63, markets: 154 },
];

const LB_FACTOR: Record<LeaderboardPeriod, number> = {
  day: 0.012,
  week: 0.09,
  month: 0.34,
  all: 1,
};

export const LEADERBOARD: Record<LeaderboardPeriod, LeaderboardEntry[]> = (
  ["day", "week", "month", "all"] as LeaderboardPeriod[]
).reduce(
  (acc, period) => {
    const rng = mulberry32(hashSeed("lb:" + period));
    const rows = LB_BASE.map((e) => ({
      ...e,
      pnl: Math.round(e.pnl * LB_FACTOR[period] * (0.7 + rng() * 0.8)),
      volume: Math.round(e.volume * LB_FACTOR[period] * (0.7 + rng() * 0.8)),
      winRate: Math.min(84, Math.max(41, Math.round(e.winRate + (rng() - 0.5) * 10))),
      markets: Math.max(3, Math.round(e.markets * (period === "all" ? 1 : LB_FACTOR[period] * 2.4))),
    }))
      .sort((a, b) => b.pnl - a.pnl)
      .map((e, i) => ({ ...e, rank: i + 1 }));
    acc[period] = rows;
    return acc;
  },
  {} as Record<LeaderboardPeriod, LeaderboardEntry[]>
);

export const YOUR_RANK: Record<LeaderboardPeriod, { rank: number; pnl: number; volume: number; winRate: number; markets: number }> = {
  day: { rank: 412, pnl: 96, volume: 1_240, winRate: 60, markets: 3 },
  week: { rank: 318, pnl: 611, volume: 8_420, winRate: 63, markets: 9 },
  month: { rank: 264, pnl: 1_874, volume: 27_300, winRate: 61, markets: 22 },
  all: { rank: 247, pnl: 2_847, volume: 64_900, winRate: 62, markets: 41 },
};

/* ---------- portfolio ---------- */

export const PORTFOLIO_CASH = 6_214.5;

export const POSITIONS: Position[] = [
  { marketId: "btc-150k", side: "YES", shares: 850, avgPrice: 0.29 },
  { marketId: "rh-1b-tvl", side: "YES", shares: 1200, avgPrice: 0.44 },
  { marketId: "nvda-200", side: "NO", shares: 600, avgPrice: 0.55 },
  { marketId: "fed-sept-cut", side: "YES", shares: 450, avgPrice: 0.63 },
  { marketId: "doge-1", side: "NO", shares: 2000, avgPrice: 0.84 },
];

export const RESOLVED: ResolvedPosition[] = [
  {
    id: "res-1",
    question: "Will Bitcoin close above $100,000 in June?",
    side: "YES",
    shares: 500,
    result: "won",
    payout: 500,
    resolvedOn: "2026-07-01",
    claimed: false,
  },
  {
    id: "res-2",
    question: "Will May CPI come in below 3.2% YoY?",
    side: "YES",
    shares: 320,
    result: "won",
    payout: 320,
    resolvedOn: "2026-06-11",
    claimed: true,
  },
  {
    id: "res-3",
    question: "Will Robinhood Chain launch native perps by June?",
    side: "YES",
    shares: 400,
    result: "lost",
    payout: 0,
    resolvedOn: "2026-07-01",
    claimed: true,
  },
];

export const BALANCE_HISTORY: PricePoint[] = (() => {
  const rng = mulberry32(hashSeed("balance"));
  const out: PricePoint[] = [];
  let v = 10_000;
  const target = 12_847;
  for (let i = 0; i < 30; i++) {
    const t = DATA_END - (29 - i) * 3 * DAY;
    const drift = (target - v) / (30 - i);
    v = Math.max(8_600, v + drift * 1.2 + (rng() - 0.48) * 320);
    out.push({ t: label(t), p: Math.round(v) });
  }
  out[29] = { ...out[29], p: target };
  return out;
})();
