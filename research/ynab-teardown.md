# Reference teardown — YNAB vs. Actual vs. Ledger

Screenshots pulled 2026-12-18 from public sources (kept here for design reference only, not for redistribution).

| File | Source |
|---|---|
| `ynab-web-plan.png` | YNAB support — "Getting Started with YNAB" (web Plan view) |
| `ynab-ios-plan.png` | YNAB support — same article (iOS Plan, empty / ready-to-assign state) |
| `ynab-ios-groceries.png` | YNAB support — "Make a habit" (iOS category card) |
| `actual-demo.png` | `actualbudget/actual` repo, `demo.png` |

## What YNAB actually does on the Plan screen

1. **Ready to Assign is a floating card, not a header row.** Lime fill, white ring, large number, a prompt under it ("What's it for?"), and the primary **Assign ▾** split button *inside* the card. On iOS it reads "$4,000.00 / What's it for?" with a "Start Assigning" button.
2. **There is no Target column.** The target is copy inside the category column: `🏠 Rent   $1,800.00 more needed` with a full-width progress track underneath (desktop), or "Spent $10.00 of $310.00" + bar (iOS). The row grows vertically instead of adding a column.
3. **Available is a status pill.** Rounded chip behind the number, coloured by state: amber with a clock glyph when underfunded/available, green when funded, red when over. The colour is attached to the number, not to a separate bar.
4. **Filter chips above the table:** All · Underfunded · Overfunded · Money Available · Snoozed, with the active chip outlined in the accent colour.
5. **Action toolbar:** `+ Category Group`, Undo, Redo, Recent Moves — text buttons, accent-coloured.
6. **Month is a page-level title.** "November ▾" in large bold type with a note field ("Enter a note…") underneath, flanked by big round chevrons. Not a small breadcrumb in a top bar.
7. **Personality on the Plan screen.** Emoji in category names. Plain-English labels for group columns ("Available to Spend", "Available for Payment").
8. **Mobile:** floating tab bar (Home / Plan / Spending / Accounts / Reflect) with the active tab in a tinted pill, a round `+` button above it, group headers showing "Available to spend" + amount, category rows with pill + bar + "$X more needed by the 31st".

## What Actual does (the thing Ledger currently echoes)

- Category | Budgeted | Spent | Balance grid, dense rows, small type, one screen per month (side-by-side months in the demo).
- Dark navy sidebar with icon + text nav; accounts listed with raw balances.
- No status pills, no filter chips, no inline target copy — state is expressed through plain numbers.
- Purple accent on "To Budget"; everything else is gray spreadsheet.

## Diagnosis

Ledger's palette and type are its own, but the **budget row anatomy is still Actual's**: a five-column grid with a dedicated Target column, a flat summary strip, and state carried by muted text and thin bars. YNAB's Plan screen gets its identity from row anatomy and state surfaces, not from its colours.

## Proposed pass (Budget screen only, keeps the fork intact)

- Drop the Target column; move target copy + progress track into the Category cell.
- Ready to Assign becomes a state-coloured hero card with the Assign split button.
- Available rendered as status pills (funded / underfunded / over / empty) with small glyphs.
- Filter chips (All / Underfunded / Overfunded / Money available) + light action row (+ Group, Undo, Recent moves).
- Per-category emoji in data.
- Month title + note field on the Budget page; keep the top bar for global nav.
- Mobile: "Available to spend" group headers, pill amounts, target copy under the name.
