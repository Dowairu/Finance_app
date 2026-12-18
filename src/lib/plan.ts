import { money } from './format'
import type { Row } from './types'

/**
 * Presentation logic for the Plan (Budget) screen, shared between pages so the
 * filter chips on Budget and the summary on Overview always agree.
 */

export type PlanFilter = 'all' | 'underfunded' | 'overfunded' | 'available'
export type RowState = 'over' | 'underfunded' | 'funded' | 'empty'

/**
 * - `over`         available is negative (overspent)
 * - `underfunded`  monthly/payoff target not fully assigned this month, or a
 *                  refill/by-date balance goal below its target balance
 * - `funded`       on track and has money left available
 * - `empty`        on track, nothing left available
 */
export function rowState(row: Row): RowState {
  if (row.available < -0.005) return 'over'
  const t = row.target
  if (t) {
    if (t.cadence === 'refill' || t.cadence === 'by-date') {
      if (row.available < t.amount - 0.005) return 'underfunded'
    } else if (row.assigned < t.amount - 0.005) {
      return 'underfunded'
    }
  }
  if (row.available > 0.005) return 'funded'
  return 'empty'
}

export function matchesFilter(row: Row, filter: PlanFilter): boolean {
  const state = rowState(row)
  switch (filter) {
    case 'all':
      return true
    case 'underfunded':
      return state === 'over' || state === 'underfunded'
    case 'overfunded':
      // Assigned more than the target asked for this month. A growing savings
      // balance (available > monthly target) is not "overfunded".
      return !!row.target && row.assigned > row.target.amount + 0.005
    case 'available':
      return row.available > 0.005
  }
}

/** The sentence beside the category name — YNAB's "$50.00 more needed". */
export function targetInfo(row: Row): { text: string; tone: 'neg' | 'warn' | 'muted' } | null {
  const state = rowState(row)
  if (state === 'over') return { text: `${money(-row.available)} over`, tone: 'neg' }
  const t = row.target
  if (!t) return null

  const isBalanceGoal = t.cadence === 'refill' || t.cadence === 'by-date'

  if (state === 'underfunded') {
    if (isBalanceGoal) {
      return {
        text: `${money(t.amount - row.available)} short of ${money(t.amount, { cents: false })}`,
        tone: 'warn',
      }
    }
    return { text: `${money(t.amount - row.assigned)} more needed`, tone: 'warn' }
  }

  if (isBalanceGoal) {
    return {
      text: `${money(row.available, { cents: false })} saved · ${money(t.amount, {
        cents: false,
      })}/mo${t.due ? ` · ${t.due}` : ''}`,
      tone: 'muted',
    }
  }
  if (t.cadence === 'payoff') {
    return { text: `${money(t.amount, { cents: false })}/mo payment`, tone: 'muted' }
  }
  return { text: `${money(t.amount, { cents: false })}/mo target`, tone: 'muted' }
}

export function barTone(row: Row): 'pos' | 'warn' | 'neg' {
  const state = rowState(row)
  return state === 'over' ? 'neg' : state === 'underfunded' ? 'warn' : 'pos'
}
