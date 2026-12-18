export type AccountType =
  | 'checking'
  | 'savings'
  | 'credit'
  | 'investment'
  | 'loan'
  | 'tracking'

export interface Account {
  id: string
  name: string
  institution: string
  type: AccountType
  balance: number
  last4: string
  /** Muted accent used for the account mark */
  color: string
  includeInNetWorth: boolean
}

export type Cadence = 'monthly' | 'by-date' | 'refill' | 'payoff'

export interface Target {
  amount: number
  cadence: Cadence
  /** e.g. "Dec 2027" for by-date goals */
  due?: string
}

export interface CategoryDef {
  id: string
  name: string
  groupId: string
  color: string
  emoji: string
  target?: Target
  /** December (current month) baseline — the source of truth */
  assigned: number
  activity: number
  /** Balance carried into December from all prior months */
  carryIn: number
}

export interface Row {
  id: string
  name: string
  groupId: string
  color: string
  emoji: string
  target?: Target
  assigned: number
  activity: number
  available: number
}

export interface Group {
  id: string
  name: string
  color: string
}

export interface Month {
  key: string
  label: string
  short: string
  year: number
  month: number
  income: number
}

export interface Txn {
  id: string
  date: string
  payee: string
  categoryId: string | null
  accountId: string
  amount: number
  cleared: boolean
}

export interface Bill {
  id: string
  name: string
  categoryId: string
  accountId: string
  amount: number
  due: string
  daysUntil: number
}
