# Ledger

A design-first prototype of a zero-based budgeting app: **Actual's ownership model, YNAB's method, and an editorial, quiet interface.**

This is a clickable, responsive front-end built against realistic mock data. The budgeting maths is real (envelope rollover, funding, overspending); persistence, imports and sync are not wired yet.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

> On Windows, if PowerShell blocks `npm.ps1`, run `cmd /c "npm run dev"` or allow local scripts with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## What's in the prototype

**Overview** — Ready to assign as the hero number, income assignment progress, net worth trend, spending by group, upcoming bills, recent activity.

**Budget** — the envelope table.
- Click any **Assigned** amount to edit it; Available, group totals and Ready to assign all update.
- **Auto-assign** funds underfunded targets in priority order until Ready to assign runs out.
- **Cover overspending** moves money from Ready to assign into overspent categories.
- Month navigation (Oct 2026 – Jan 2027). Past months are derived backwards; future months start unassigned and carry balances forward.
- Collapsible groups. Mobile gets a card layout with inline editing.

**Accounts** — account cards with net-worth contribution, searchable/filterable transaction register, cleared indicators.

**Reports** — net worth, income vs spending, spending by group, biggest envelopes, savings rate, age of money.

**Everywhere** — command palette (`⌘K` / `Ctrl+K`), quick-add transaction modal, light/dark theme (persisted, or force with `?theme=light` / `?theme=dark`), mobile bottom navigation, keyboard-accessible controls.

## Design decisions

| Decision | Why |
|---|---|
| **Monochrome UI, colour only for money direction** | Near-black is the brand accent (buttons, active states). Green/red mean positive/negative and nothing else. Category chips use a muted, earthy palette so they read as labels, not confetti. |
| **Instrument Serif for display numbers, Inter for data** | Serif gives hero amounts and page titles an editorial, trustworthy feel; Inter with tabular numerals keeps tables precise. |
| **"Available" is the hero per row** | It's the only number a zero-based budgeter actually needs. Activity is muted; negatives get a soft red pill. |
| **Targets show funding, not balance** | Monthly/payoff targets measure `assigned / target`; refill and by-date goals measure `available / target`. A paid-off bill reads 100%, not 0%. |
| **Warm paper canvas, not stark white** | `#f4f1ea` canvas with `#fffdf8` cards; dark mode is warm near-black. |
| **Hand-rolled SVG charts** | Consistent stroke, fills and label typography without a chart library. |

Tokens live in `src/index.css`. The core palette:

```
canvas #f4f1ea   surface #fffdf8   ink #1a1814   line #e3ded2
pos #1c7a4d      neg #ad3018        warn #96621a
```

## Project layout

```
src/
  lib/
    data.ts       categories, targets, accounts, transactions, month generation
    store.tsx     theme, month index, budget overrides, transactions
    format.ts     currency / date helpers
    types.ts
  components/
    AppShell.tsx  sidebar, top bar, mobile tabs, command palette, quick add
    ui.tsx        primitives: Card, Button, Pill, Money, InlineAmount, Modal, …
    charts.tsx    AreaChart, Sparkline, CashflowBars, SpendingBars
  pages/          Dashboard, Budget, Accounts, Reports
```

## Real vs. mocked

| Real | Mocked |
|---|---|
| Envelope rollover, group/total maths, Ready to assign | The dataset (one household, static accounts) |
| Inline edits, auto-assign, cover overspending, month carryover | Bank connections and imports |
| Quick-add adding a transaction to the register | New transactions don't yet change account balances or envelope activity |
| Routing, theme persistence, filters, search, command palette | Auth, sync, multi-budget |

## Where this goes next

1. **Engine** — port Actual's `loot-core` budgeting logic rather than re-deriving it; keep this UI layer.
2. **Persistence & sync** — SQLite locally, CRDT sync, optional self-hosted server.
3. **Imports** — SimpleFIN / GoCardless / CSV, plus reconciliation.
4. **Full targets** — by-date goals with "needed per month", payoff calculators, scheduled transactions and upcoming forecasts.
5. **Mobile PWA** — installable, offline-first.
