# FutureCast

**Trade what happens next.** A prediction-market platform for stocks, crypto, economic events, and Robinhood Chain projects.

Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, and Lucide icons.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build && npm start`. Deploys to Vercel as-is.

## What's inside

| Route | What it does |
| --- | --- |
| `/` | Hero, live ticker tape, featured markets, trending board, how-it-works, categories, creator CTA |
| `/markets` | Full discovery — search, category filters, sorting (trending / volume / newest / ending soon), empty state. Reads `?q=`, `?cat=`, `?sort=` so nav search, footer links, and category tiles deep-link into it |
| `/market/[id]` | Large probability chart with range tabs, YES/NO trade panel with live payout math, volume + liquidity, recent trades, resolution source & rules, working discussion, related markets |
| `/create` | 3-step wizard — question + category, outcomes/date/source, liquidity + live preview card, success screen. The **Improve with AI** button rewrites vague questions into resolvable ones |
| `/portfolio` | Demo balance, account-value chart, open positions with P&L and potential payouts, resolved markets, claimable winnings (Claim actually moves money into the balance) |
| `/leaderboard` | 24h / 7d / 30d / all-time tabs, top-3 podium, ranked table with win-rate bars, pinned "You" row |

Everything specified is wired: wallet modal (connect/disconnect, address pill, copy), mobile overlay nav with morphing hamburger, toasts, YES/NO preselect from card quick-buttons (`?side=yes`), and settlement math throughout (winning shares settle at $1, losing shares at $0).

## Structure

```
app/            pages (all client components) + providers (wallet/toast contexts)
components/     nav, footer, market-card, trade-panel, probability-chart,
                sparkline, wallet-modal, discussion, filters, sort menu, ticker
lib/            types, mock data (seeded/deterministic), formatters + payout math
```

## Notes

- **Mock data** lives in `lib/data.ts`. Price histories, trades, and comments come from a seeded PRNG, so server and client always render identically (no hydration drift). Edit the `DEFS` array to add markets.
- **Improve with AI** is a local heuristic in `lib/utils.ts` (`improveQuestion`) with a simulated delay — swap the `setTimeout` in `app/create/page.tsx` for a real LLM call when you wire a backend.
- Fonts (Geist / Geist Mono) load from Google Fonts at runtime; design tokens live in `tailwind.config.ts` and `app/globals.css`.
- No wallet libraries included — the connect flow is simulated, so the whole thing runs with zero config.
