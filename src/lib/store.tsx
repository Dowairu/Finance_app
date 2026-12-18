import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  computeMonth,
  CURRENT_MONTH_INDEX,
  MONTHS,
  TRANSACTIONS,
  type MonthView,
} from './data'
import type { Txn } from './types'

type Theme = 'light' | 'dark'

interface Store {
  monthIndex: number
  setMonthIndex: (index: number) => void
  view: MonthView
  setAssigned: (categoryId: string, amount: number) => void
  coverOverspending: () => void
  autoAssign: () => void
  /** True when the visible month has been edited away from its baseline */
  hasOverrides: boolean
  /** Discards every edit made to the visible month */
  resetMonth: () => void
  /** Free-text note attached to the visible month */
  note: string
  setNote: (text: string) => void
  theme: Theme
  toggleTheme: () => void
  txns: Txn[]
  addTxn: (txn: Omit<Txn, 'id'>) => void
}

const StoreContext = createContext<Store | null>(null)

function readTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const param = new URLSearchParams(window.location.search).get('theme')
  if (param === 'light' || param === 'dark') return param
  const stored = window.localStorage.getItem('ledger-theme')
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readNotes(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem('ledger-notes')
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [monthIndex, setMonthIndex] = useState(CURRENT_MONTH_INDEX)
  const [theme, setTheme] = useState<Theme>(readTheme)
  const [overrides, setOverrides] = useState<Record<string, Record<string, number>>>({})
  const [notes, setNotes] = useState<Record<string, string>>(readNotes)
  const [txns, setTxns] = useState<Txn[]>(TRANSACTIONS)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    window.localStorage.setItem('ledger-theme', theme)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#121110' : '#f4f1ea')
  }, [theme])

  const monthKey = MONTHS[monthIndex].key
  const monthOverrides = overrides[monthKey] ?? {}

  const view = useMemo(
    () => computeMonth(monthIndex, monthOverrides),
    [monthIndex, monthOverrides],
  )

  const setAssigned = useCallback(
    (categoryId: string, amount: number) => {
      const next = Math.max(0, Math.round(amount * 100) / 100)
      setOverrides((prev) => ({
        ...prev,
        [monthKey]: { ...prev[monthKey], [categoryId]: next },
      }))
    },
    [monthKey],
  )

  const coverOverspending = useCallback(() => {
    const deficits = view.rows
      .filter((r) => r.available < -0.005)
      .map((r) => ({ id: r.id, assigned: r.assigned, deficit: -r.available }))
    if (deficits.length === 0) return
    setOverrides((prev) => {
      const patch = { ...prev[monthKey] }
      for (const d of deficits) patch[d.id] = Math.round((d.assigned + d.deficit) * 100) / 100
      return { ...prev, [monthKey]: patch }
    })
  }, [view, monthKey])

  const autoAssign = useCallback(() => {
    let ready = view.readyToAssign
    const patch: Record<string, number> = {}
    for (const row of view.rows) {
      if (!row.target || row.target.cadence === 'payoff') continue
      const deficit = row.target.amount - row.assigned
      if (deficit <= 0.005) continue
      const give = Math.min(deficit, ready)
      if (give <= 0.005) continue
      patch[row.id] = Math.round((row.assigned + give) * 100) / 100
      ready -= give
    }
    if (Object.keys(patch).length === 0) return
    setOverrides((prev) => ({ ...prev, [monthKey]: { ...prev[monthKey], ...patch } }))
  }, [view, monthKey])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const addTxn = useCallback((txn: Omit<Txn, 'id'>) => {
    setTxns((prev) => [{ ...txn, id: `t-${Date.now()}` }, ...prev])
  }, [])

  const hasOverrides = Object.keys(monthOverrides).length > 0

  const resetMonth = useCallback(() => {
    setOverrides((prev) => {
      if (!(monthKey in prev)) return prev
      const next = { ...prev }
      delete next[monthKey]
      return next
    })
  }, [monthKey])

  const setNote = useCallback(
    (text: string) => {
      setNotes((prev) => {
        const next = { ...prev, [monthKey]: text }
        try {
          window.localStorage.setItem('ledger-notes', JSON.stringify(next))
        } catch {
          // storage unavailable — keep the note in memory for this session
        }
        return next
      })
    },
    [monthKey],
  )

  const value: Store = {
    monthIndex,
    setMonthIndex,
    view,
    setAssigned,
    coverOverspending,
    autoAssign,
    hasOverrides,
    resetMonth,
    note: notes[monthKey] ?? '',
    setNote,
    theme,
    toggleTheme,
    txns,
    addTxn,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
