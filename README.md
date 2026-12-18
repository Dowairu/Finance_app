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

**Budget** — the Plan screen, rebuilt around state rather than a spreadsheet (v2).
- **Ready to assign is a state-coloured card**: forest green with money left, brick red when over-assigned, ink at zero. It holds the **Assign ▾** split button (fund underfunded targets · cover overspending · reset this month) and an inline "cover it" link when something is overspent.
- **Targets live inside the category cell** — "`$50.00 more needed`", "`$1,450 saved · $250/mo · Jun 2027`", "`$2,450/mo target`" — with the progress track underneath. There is no separate Target column.
- **Available is a status pill**: green with money left, amber with a clock glyph when underfunded, red when overspent, plain muted text at zero.
- **Filter chips** above the table: All · Underfunded · Overfunded · Money available.
- Categories carry emoji; the month title is a page-level heading with a per-month note field.
- Click any **Assigned** amount to edit it; Available, group totals and Ready to assign all update.
- Month navigation (Oct 2026 – Jan 2027). Past months are derived backwards; future months start unassigned and carry balances forward. Overspending does not carry as a negative envelope — it is deducted from next month's Ready to assign.
- Collapsible groups. Mobile gets a card layout: "Available to spend" group headers, pill amounts, target copy under the bar, inline editing.

**Accounts** — account cards with net-worth contribution, searchable/filterable transaction register, cleared indicators.

**Reports** — net worth, income vs spending, spending by group, biggest envelopes, savings rate, age of money.

**Everywhere** — command palette (`⌘K` / `Ctrl+K`), quick-add transaction modal, light/dark theme (persisted, or force with `?theme=light` / `?theme=dark`), mobile bottom navigation, keyboard-accessible controls.

## Design decisions

| Decision | Why |
|---|---|
| **Monochrome UI, colour only for money direction** | Near-black is the brand accent (buttons, active states). Green/red mean positive/negative and nothing else. Category chips use a muted, earthy palette so they read as labels, not confetti. |
| **Instrument Serif for display numbers, Inter for data** | Serif gives hero amounts and page titles an editorial, trustworthy feel; Inter with tabular numerals keeps tables precise. |
| **State lives on the surface, not in a column** | The Plan screen borrows YNAB's row anatomy — target copy inside the category cell, Available as a status pill, Ready to assign as a state-coloured card — while keeping Ledger's palette and type. |
| **Targets show funding, not balance** | Monthly/payoff targets measure `assigned / target`; refill and by-date goals measure `available / target`. A paid-off bill reads 100%, not 0%. Healthy progress bars are faded; amber and red stay full-strength. |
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
    store.tsx     theme, month index, budget overrides, notes, transactions
    plan.ts       row state, filters and target copy for the Plan screen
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

## Backlog

### Installable web app (PWA) — next up
Make Ledger installable on a phone or desktop straight from the browser:

- `manifest.webmanifest`: name, `short_name`, `display: standalone`, `start_url`, theme/background colours, 192/512 and maskable icons.
- Service worker via `vite-plugin-pwa`: precache the app shell, offline fallback, update prompt.
- iOS meta tags: `apple-mobile-web-app-capable`, status-bar style, `apple-touch-icon` (iOS ignores the manifest icon for the home screen).
- Safe-area insets for the mobile tab bar (partly in place already).
- Optional `beforeinstallprompt` "Install app" button.
- **Caveat:** service workers and install prompts require a secure context. `localhost` is fine, but testing on a phone over plain `http://192.168.x.x` will not register a service worker — use an HTTPS tunnel (e.g. Cloudflare quick tunnel) or a trusted local certificate.

## Where this goes next

1. **PWA** — manifest + service worker so it installs and works offline (above).
2. **Engine** — port Actual's `loot-core` budgeting logic rather than re-deriving it; keep this UI layer.
3. **Persistence & sync** — SQLite locally, CRDT sync, optional self-hosted server.
4. **Imports** — SimpleFIN / GoCardless / CSV, plus reconciliation.
5. **Full targets** — by-date goals with "needed per month", payoff calculators, scheduled transactions and upcoming forecasts.
