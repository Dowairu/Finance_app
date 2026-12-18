import type {
  Account,
  Bill,
  CategoryDef,
  Group,
  Month,
  Row,
  Txn,
} from './types'

/* ---------------------------------------------------------------------------
   Categories
   The palette is deliberately muted — chips should read as labels, not confetti.
   --------------------------------------------------------------------------- */

export const CATEGORY_COLORS = {
  slate: '#6b7c93',
  sage: '#6e8b74',
  ochre: '#bf8a3e',
  plum: '#8e6e8f',
  teal: '#4e8c87',
  rust: '#a2624a',
}

export const GROUPS: Group[] = [
  { id: 'bills', name: 'Bills', color: CATEGORY_COLORS.slate },
  { id: 'everyday', name: 'Everyday', color: CATEGORY_COLORS.sage },
  { id: 'true', name: 'True Expenses', color: CATEGORY_COLORS.ochre },
  { id: 'life', name: 'Quality of Life', color: CATEGORY_COLORS.plum },
  { id: 'goals', name: 'Savings & Goals', color: CATEGORY_COLORS.teal },
  { id: 'debt', name: 'Debt', color: CATEGORY_COLORS.rust },
]

export const CATEGORY_DEFS: CategoryDef[] = [
  // Bills
  { id: 'mortgage', name: 'Mortgage', groupId: 'bills', color: CATEGORY_COLORS.slate, emoji: '🏠', target: { amount: 2450, cadence: 'monthly' }, assigned: 2450, activity: -2450, carryIn: 0 },
  { id: 'utilities', name: 'Utilities', groupId: 'bills', color: CATEGORY_COLORS.slate, emoji: '💡', target: { amount: 210, cadence: 'monthly' }, assigned: 210, activity: -186.42, carryIn: 0 },
  { id: 'internet', name: 'Internet', groupId: 'bills', color: CATEGORY_COLORS.slate, emoji: '🌐', target: { amount: 80, cadence: 'monthly' }, assigned: 80, activity: -80, carryIn: 0 },
  { id: 'phone', name: 'Phone', groupId: 'bills', color: CATEGORY_COLORS.slate, emoji: '📱', target: { amount: 65, cadence: 'monthly' }, assigned: 65, activity: -65, carryIn: 0 },
  { id: 'insurance', name: 'Insurance', groupId: 'bills', color: CATEGORY_COLORS.slate, emoji: '🛡️', target: { amount: 240, cadence: 'monthly' }, assigned: 240, activity: -240, carryIn: 0 },

  // Everyday
  { id: 'groceries', name: 'Groceries', groupId: 'everyday', color: CATEGORY_COLORS.sage, emoji: '🛒', target: { amount: 620, cadence: 'monthly' }, assigned: 620, activity: -498.37, carryIn: 0 },
  { id: 'transport', name: 'Transportation', groupId: 'everyday', color: CATEGORY_COLORS.sage, emoji: '🚇', target: { amount: 180, cadence: 'monthly' }, assigned: 180, activity: -142.8, carryIn: 0 },
  { id: 'dining', name: 'Dining Out', groupId: 'everyday', color: CATEGORY_COLORS.sage, emoji: '🍽️', target: { amount: 260, cadence: 'monthly' }, assigned: 260, activity: -302.45, carryIn: 0 },
  { id: 'coffee', name: 'Coffee', groupId: 'everyday', color: CATEGORY_COLORS.sage, emoji: '☕', target: { amount: 60, cadence: 'monthly' }, assigned: 60, activity: -47.5, carryIn: 0 },

  // True expenses
  { id: 'auto', name: 'Auto Maintenance', groupId: 'true', color: CATEGORY_COLORS.ochre, emoji: '🚗', target: { amount: 120, cadence: 'monthly' }, assigned: 120, activity: 0, carryIn: 220 },
  { id: 'home', name: 'Home Maintenance', groupId: 'true', color: CATEGORY_COLORS.ochre, emoji: '🔧', target: { amount: 150, cadence: 'monthly' }, assigned: 150, activity: -89, carryIn: 150 },
  { id: 'medical', name: 'Medical', groupId: 'true', color: CATEGORY_COLORS.ochre, emoji: '🩺', target: { amount: 90, cadence: 'monthly' }, assigned: 90, activity: -25, carryIn: 90 },
  { id: 'subs', name: 'Subscriptions', groupId: 'true', color: CATEGORY_COLORS.ochre, emoji: '📺', target: { amount: 74, cadence: 'monthly' }, assigned: 74, activity: -74, carryIn: 0 },
  { id: 'travel', name: 'Travel', groupId: 'true', color: CATEGORY_COLORS.ochre, emoji: '✈️', target: { amount: 300, cadence: 'refill' }, assigned: 300, activity: 0, carryIn: 600 },

  // Quality of life
  { id: 'shopping', name: 'Shopping', groupId: 'life', color: CATEGORY_COLORS.plum, emoji: '🛍️', target: { amount: 150, cadence: 'monthly' }, assigned: 100, activity: -88.2, carryIn: 0 },
  { id: 'entertainment', name: 'Entertainment', groupId: 'life', color: CATEGORY_COLORS.plum, emoji: '🎬', target: { amount: 80, cadence: 'monthly' }, assigned: 80, activity: -34, carryIn: 0 },
  { id: 'fitness', name: 'Fitness', groupId: 'life', color: CATEGORY_COLORS.plum, emoji: '🏋️', target: { amount: 45, cadence: 'monthly' }, assigned: 45, activity: -45, carryIn: 0 },
  { id: 'gifts', name: 'Gifts', groupId: 'life', color: CATEGORY_COLORS.plum, emoji: '🎁', target: { amount: 50, cadence: 'refill' }, assigned: 50, activity: -20, carryIn: 0 },

  // Savings
  { id: 'emergency', name: 'Emergency Fund', groupId: 'goals', color: CATEGORY_COLORS.teal, emoji: '💰', target: { amount: 500, cadence: 'monthly' }, assigned: 500, activity: 0, carryIn: 3700 },
  { id: 'vacation', name: 'Vacation', groupId: 'goals', color: CATEGORY_COLORS.teal, emoji: '🏝️', target: { amount: 250, cadence: 'by-date', due: 'Jun 2027' }, assigned: 250, activity: 0, carryIn: 1200 },
  { id: 'retirement', name: 'Retirement', groupId: 'goals', color: CATEGORY_COLORS.teal, emoji: '🌱', target: { amount: 400, cadence: 'monthly' }, assigned: 400, activity: 0, carryIn: 2400 },

  // Debt
  { id: 'card', name: 'Credit Card Payment', groupId: 'debt', color: CATEGORY_COLORS.rust, emoji: '💳', target: { amount: 320, cadence: 'payoff' }, assigned: 320, activity: -320, carryIn: 0 },
  { id: 'student', name: 'Student Loan', groupId: 'debt', color: CATEGORY_COLORS.rust, emoji: '🎓', target: { amount: 285, cadence: 'payoff' }, assigned: 285, activity: -285, carryIn: 0 },
]

export const CATEGORY_BY_ID = new Map(CATEGORY_DEFS.map((c) => [c.id, c]))

/* ---------------------------------------------------------------------------
   Months
   --------------------------------------------------------------------------- */

export const MONTHS: Month[] = [
  { key: '2026-10', label: 'October 2026', short: 'Oct', year: 2026, month: 9, income: 7450 },
  { key: '2026-11', label: 'November 2026', short: 'Nov', year: 2026, month: 10, income: 7450 },
  { key: '2026-12', label: 'December 2026', short: 'Dec', year: 2026, month: 11, income: 7450 },
  { key: '2027-01', label: 'January 2027', short: 'Jan', year: 2027, month: 0, income: 7450 },
]

export const CURRENT_MONTH_INDEX = 2

export interface MonthView {
  month: Month
  rows: Row[]
  groups: Array<{
    id: string
    name: string
    color: string
    assigned: number
    activity: number
    available: number
    rows: Row[]
  }>
  totals: { assigned: number; activity: number; available: number }
  readyToAssign: number
  overspent: Row[]
  underfunded: Row[]
}

/**
 * Rebuilds a month's envelopes from the December baseline, walking backwards
 * for history and forwards for future months so carryover stays coherent.
 */
export function computeMonth(
  index: number,
  overrides: Record<string, number> = {},
): MonthView {
  const state = new Map<string, { assigned: number; activity: number; available: number }>()

  for (const d of CATEGORY_DEFS) {
    state.set(d.id, {
      assigned: d.assigned,
      activity: d.activity,
      available: d.carryIn + d.assigned + d.activity,
    })
  }

  let carryDeduction = 0

  if (index > CURRENT_MONTH_INDEX) {
    for (let i = CURRENT_MONTH_INDEX; i < index; i++) {
      for (const d of CATEGORY_DEFS) {
        const s = state.get(d.id)!
        // Cash overspending doesn't roll over as a negative envelope — it comes
        // out of next month's Ready to assign, the way YNAB handles it.
        if (s.available < -0.005) carryDeduction += -s.available
        state.set(d.id, { assigned: 0, activity: 0, available: Math.max(0, s.available) })
      }
    }
  } else if (index < CURRENT_MONTH_INDEX) {
    for (let i = CURRENT_MONTH_INDEX; i > index; i--) {
      const factor = i === 1 ? 0.94 : 0.91
      for (const d of CATEGORY_DEFS) {
        const s = state.get(d.id)!
        const activity = d.activity * factor
        state.set(d.id, {
          assigned: d.assigned,
          activity,
          available: s.available - d.assigned - activity,
        })
      }
    }
  }

  const rows: Row[] = CATEGORY_DEFS.map((d) => {
    const s = state.get(d.id)!
    const assigned = overrides[d.id] ?? s.assigned
    return {
      id: d.id,
      name: d.name,
      groupId: d.groupId,
      color: d.color,
      emoji: d.emoji,
      target: d.target,
      assigned,
      activity: s.activity,
      available: s.available + (assigned - s.assigned),
    }
  })

  const groups = GROUPS.map((g) => {
    const groupRows = rows.filter((r) => r.groupId === g.id)
    return {
      ...g,
      rows: groupRows,
      assigned: sum(groupRows, 'assigned'),
      activity: sum(groupRows, 'activity'),
      available: sum(groupRows, 'available'),
    }
  })

  const totals = {
    assigned: sum(rows, 'assigned'),
    activity: sum(rows, 'activity'),
    available: sum(rows, 'available'),
  }

  const month = MONTHS[index]

  return {
    month,
    rows,
    groups,
    totals,
    readyToAssign: month.income - totals.assigned - carryDeduction,
    overspent: rows.filter((r) => r.available < -0.005),
    underfunded: rows.filter(
      (r) => r.target && r.assigned < r.target.amount && r.target.cadence !== 'payoff',
    ),
  }
}

function sum(rows: Row[], key: 'assigned' | 'activity' | 'available') {
  return rows.reduce((acc, r) => acc + r[key], 0)
}

/**
 * Monthly and payoff targets are about funding this month (assigned vs target).
 * Refill and by-date goals are about the balance you've built (available vs target).
 */
export function targetProgress(row: Row) {
  if (!row.target || row.target.amount === 0) return null
  const value =
    row.target.cadence === 'refill' || row.target.cadence === 'by-date'
      ? row.available
      : row.assigned
  return Math.max(0, Math.min(1, value / row.target.amount))
}

/* ---------------------------------------------------------------------------
   Accounts
   --------------------------------------------------------------------------- */

export const ACCOUNTS: Account[] = [
  { id: 'checking', name: 'Everyday Checking', institution: 'Chase', type: 'checking', balance: 4218.65, last4: '4821', color: '#6b7c93', includeInNetWorth: true },
  { id: 'savings', name: 'High-Yield Savings', institution: 'Ally', type: 'savings', balance: 18940, last4: '9930', color: '#4e8c87', includeInNetWorth: true },
  { id: 'card', name: 'Sapphire Card', institution: 'Chase', type: 'credit', balance: -1284.33, last4: '1042', color: '#8e6e8f', includeInNetWorth: true },
  { id: 'brokerage', name: 'Brokerage', institution: 'Fidelity', type: 'investment', balance: 86420, last4: '7715', color: '#bf8a3e', includeInNetWorth: true },
  { id: 'home', name: 'Home', institution: 'Tracking', type: 'tracking', balance: 342000, last4: '—', color: '#6e8b74', includeInNetWorth: true },
  { id: 'mortgage', name: 'Mortgage', institution: 'Wells Fargo', type: 'loan', balance: -214500, last4: '3308', color: '#a2624a', includeInNetWorth: true },
]

export const ACCOUNT_BY_ID = new Map(ACCOUNTS.map((a) => [a.id, a]))

export const NET_WORTH = ACCOUNTS.filter((a) => a.includeInNetWorth).reduce(
  (acc, a) => acc + a.balance,
  0,
)

export const NET_WORTH_SERIES = [
  181200, 186400, 189900, 194300, 197800, 202600, 207100, 212300, 218700, 224900, 230600, 235794,
]

/* ---------------------------------------------------------------------------
   Transactions
   --------------------------------------------------------------------------- */

export const TRANSACTIONS: Txn[] = [
  { id: 't1', date: '2026-12-18', payee: 'Whole Foods Market', categoryId: 'groceries', accountId: 'checking', amount: -86.42, cleared: true },
  { id: 't2', date: '2026-12-17', payee: 'Blue Bottle Coffee', categoryId: 'coffee', accountId: 'card', amount: -6.75, cleared: true },
  { id: 't3', date: '2026-12-17', payee: 'Spotify', categoryId: 'subs', accountId: 'card', amount: -11.99, cleared: true },
  { id: 't4', date: '2026-12-16', payee: 'Shell', categoryId: 'transport', accountId: 'card', amount: -52.1, cleared: true },
  { id: 't5', date: '2026-12-16', payee: 'Sweetgreen', categoryId: 'dining', accountId: 'checking', amount: -18.95, cleared: true },
  { id: 't6', date: '2026-12-15', payee: 'Amazon', categoryId: 'shopping', accountId: 'card', amount: -43.28, cleared: false },
  { id: 't7', date: '2026-12-15', payee: 'Paycheck — Northwind', categoryId: null, accountId: 'checking', amount: 3725, cleared: true },
  { id: 't8', date: '2026-12-14', payee: 'Con Edison', categoryId: 'utilities', accountId: 'checking', amount: -96.14, cleared: true },
  { id: 't9', date: '2026-12-13', payee: "Trader Joe's", categoryId: 'groceries', accountId: 'checking', amount: -74.19, cleared: true },
  { id: 't10', date: '2026-12-12', payee: 'Netflix', categoryId: 'subs', accountId: 'card', amount: -22.99, cleared: true },
  { id: 't11', date: '2026-12-11', payee: 'Rent — 14 Ashby St', categoryId: 'mortgage', accountId: 'checking', amount: -2450, cleared: true },
  { id: 't12', date: '2026-12-10', payee: 'Equinox', categoryId: 'fitness', accountId: 'card', amount: -45, cleared: true },
  { id: 't13', date: '2026-12-09', payee: 'Delta Air Lines', categoryId: 'travel', accountId: 'card', amount: -312.4, cleared: false },
  { id: 't14', date: '2026-12-08', payee: 'Paycheck — Northwind', categoryId: null, accountId: 'checking', amount: 3725, cleared: true },
  { id: 't15', date: '2026-12-07', payee: 'Osteria Morini', categoryId: 'dining', accountId: 'card', amount: -128.5, cleared: true },
  { id: 't16', date: '2026-12-06', payee: 'MTA', categoryId: 'transport', accountId: 'checking', amount: -33, cleared: true },
  { id: 't17', date: '2026-12-05', payee: 'CVS Pharmacy', categoryId: 'medical', accountId: 'checking', amount: -25, cleared: true },
  { id: 't18', date: '2026-12-04', payee: 'Uniqlo', categoryId: 'shopping', accountId: 'card', amount: -44.92, cleared: true },
  { id: 't19', date: '2026-12-03', payee: 'Verizon', categoryId: 'phone', accountId: 'checking', amount: -65, cleared: true },
  { id: 't20', date: '2026-12-02', payee: 'State Farm', categoryId: 'insurance', accountId: 'checking', amount: -240, cleared: true },
]

export const UPCOMING_BILLS: Bill[] = [
  { id: 'b1', name: 'Con Edison', categoryId: 'utilities', accountId: 'checking', amount: 96.14, due: '2026-12-22', daysUntil: 4 },
  { id: 'b2', name: 'Verizon', categoryId: 'phone', accountId: 'checking', amount: 65, due: '2026-12-24', daysUntil: 6 },
  { id: 'b3', name: 'Sapphire payment', categoryId: 'card', accountId: 'checking', amount: 320, due: '2026-12-28', daysUntil: 10 },
  { id: 'b4', name: 'Equinox', categoryId: 'fitness', accountId: 'card', amount: 45, due: '2027-01-01', daysUntil: 14 },
  { id: 'b5', name: 'State Farm', categoryId: 'insurance', accountId: 'checking', amount: 240, due: '2027-01-03', daysUntil: 16 },
]

/* ---------------------------------------------------------------------------
   Reports
   --------------------------------------------------------------------------- */

export const CASHFLOW = [
  { label: 'Jul', income: 7250, expense: 5910 },
  { label: 'Aug', income: 7100, expense: 6480 },
  { label: 'Sep', income: 7450, expense: 6120 },
  { label: 'Oct', income: 7450, expense: 5840 },
  { label: 'Nov', income: 7450, expense: 6310 },
  { label: 'Dec', income: 7450, expense: 4993 },
]

export function spendingByGroup(view: MonthView) {
  return view.groups
    .map((g) => ({
      id: g.id,
      name: g.name,
      color: g.color,
      amount: Math.abs(g.activity),
    }))
    .filter((g) => g.amount > 0)
    .sort((a, b) => b.amount - a.amount)
}

export const AGE_OF_MONEY = 34
