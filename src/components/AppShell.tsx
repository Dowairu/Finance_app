import { clsx } from 'clsx'
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Command,
  CornerDownLeft,
  Landmark,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings2,
  Sun,
  Wallet,
  Wand2,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ACCOUNTS, CATEGORY_DEFS, CURRENT_MONTH_INDEX, MONTHS } from '../lib/data'
import { money } from '../lib/format'
import { useStore } from '../lib/store'
import { Button, CategoryChip, Field, IconButton, Modal, Select, TextInput } from './ui'

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/accounts', label: 'Accounts', icon: Landmark },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[7px] bg-ink text-canvas"
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.58}
        height={size * 0.58}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <path
          d="M4 7h16M4 12h9M4 17h12"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

/* ------------------------------------------------------------------ shell */

export function AppShell() {
  const { theme, toggleTheme } = useStore()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh bg-canvas">
      <Sidebar onAdd={() => setQuickAddOpen(true)} />

      <div className="lg:pl-[240px]">
        <TopBar
          theme={theme}
          onToggleTheme={toggleTheme}
          onSearch={() => setPaletteOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1240px] px-4 pb-28 pt-5 sm:px-6 lg:px-9 lg:pb-14 lg:pt-7">
          <div key={location.pathname} className="animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileTabs onAdd={() => setQuickAddOpen(true)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onQuickAdd={() => {
          setPaletteOpen(false)
          setQuickAddOpen(true)
        }}
      />
      <QuickAdd open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  )
}

/* ---------------------------------------------------------------- sidebar */

function Sidebar({ onAdd }: { onAdd: () => void }) {
  const { view, setMonthIndex, monthIndex } = useStore()
  const { pathname } = useLocation()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-line bg-canvas lg:flex">
      <div className="flex h-14 items-center gap-2.5 px-5">
        <BrandMark />
        <span className="font-display text-[21px] leading-none tracking-tight">Ledger</span>
      </div>

      <div className="px-3 pt-1.5">
        <button className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-surface p-2 text-left transition-colors hover:border-line-strong">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[10.5px] font-semibold text-canvas">
            JS
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-medium leading-tight">
              Jordan &amp; Sam
            </span>
            <span className="block text-[10.5px] leading-tight text-muted">Household budget</span>
          </span>
          <ChevronsUpDown size={13} className="shrink-0 text-faint" />
        </button>
      </div>

      <nav className="mt-5 px-3">
        <div className="label-xs px-2 pb-2">Workspace</div>
        <div className="space-y-0.5">
          {NAV.map((item) => {
            const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className={clsx(
                  'group flex h-9 items-center gap-2.5 rounded-[10px] px-2 text-[13px] transition-colors',
                  active
                    ? 'bg-surface font-medium text-ink shadow-[0_1px_2px_rgba(26,24,20,0.05)]'
                    : 'text-ink-2 hover:bg-canvas-2 hover:text-ink',
                )}
              >
                <Icon size={16} strokeWidth={active ? 2.1 : 1.8} className={active ? '' : 'text-muted'} />
                <span className="flex-1">{item.label}</span>
                {item.to === '/budget' && view.overspent.length > 0 && (
                  <span className="size-1.5 rounded-full bg-neg" aria-label="Overspent categories" />
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      <div className="mt-6 px-3">
        <div className="flex items-center justify-between px-2 pb-2">
          <div className="label-xs">This month</div>
          <button
            onClick={() => setMonthIndex(CURRENT_MONTH_INDEX)}
            className={clsx(
              'text-[10.5px] transition-colors hover:text-ink',
              monthIndex === CURRENT_MONTH_INDEX ? 'text-faint' : 'text-ink-2 underline decoration-line-strong underline-offset-2',
            )}
          >
            Today
          </button>
        </div>
        <div className="space-y-1 rounded-xl border border-line bg-surface p-3">
          <SideRow label="Income" value={view.month.income} />
          <SideRow label="Assigned" value={-view.totals.assigned} muted />
          <div className="my-1.5 border-t border-line" />
          <div className="flex items-baseline justify-between">
            <span className="text-[11.5px] font-medium text-ink">Left to assign</span>
            <span
              className={clsx(
                'tnum text-[13px] font-semibold',
                view.readyToAssign < 0 ? 'text-neg' : 'text-ink',
              )}
            >
              {money(view.readyToAssign, { cents: false })}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-canvas-2">
            <div
              className="h-full rounded-full bg-ink"
              style={{
                width: `${Math.min(100, (view.totals.assigned / view.month.income) * 100)}%`,
              }}
            />
          </div>
          <button
            onClick={onAdd}
            className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-ink text-[12px] font-medium text-canvas transition-opacity hover:opacity-90"
          >
            <Plus size={13} /> Add transaction
          </button>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2 text-[10.5px] text-faint">
          <span className="size-1.5 rounded-full bg-pos" />
          Prototype · local data
        </div>
        <Link
          to="/reports"
          className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-canvas-2 hover:text-ink"
          aria-label="Settings"
        >
          <Settings2 size={15} />
        </Link>
      </div>
    </aside>
  )
}

function SideRow({ label, value, muted }: { label: string; value: number; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-[11.5px] text-muted">{label}</span>
      <span className={clsx('tnum text-[12px]', muted ? 'text-muted' : 'text-ink')}>
        {money(value, { cents: false })}
      </span>
    </div>
  )
}

/* ----------------------------------------------------------------- topbar */

function TopBar({
  theme,
  onToggleTheme,
  onSearch,
}: {
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onSearch: () => void
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-canvas/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 lg:hidden">
        <BrandMark size={24} />
        <span className="font-display text-[19px] leading-none tracking-tight">Ledger</span>
      </div>

      <MonthStepper className="hidden lg:flex" />

      <div className="ml-auto flex items-center gap-1">
        <button
          onClick={onSearch}
          className="hidden h-8 items-center gap-2 rounded-full border border-line bg-surface pl-2.5 pr-2 text-[12px] text-muted transition-colors hover:border-line-strong hover:text-ink sm:flex"
        >
          <Search size={13} />
          <span>Search</span>
          <kbd className="ml-3 flex items-center gap-0.5 rounded-[5px] border border-line bg-canvas px-1.5 py-0.5 font-sans text-[10px] text-faint">
            <Command size={9} /> K
          </kbd>
        </button>
        <IconButton label="Search" onClick={onSearch} className="sm:hidden">
          <Search size={17} />
        </IconButton>
        <IconButton label="Toggle theme" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </IconButton>
        <span className="ml-1 grid size-7 place-items-center rounded-full bg-ink text-[10.5px] font-semibold text-canvas">
          JS
        </span>
      </div>
    </header>
  )
}

export function MonthStepper({ className }: { className?: string }) {
  const { monthIndex, setMonthIndex, view } = useStore()
  return (
    <div className={clsx('flex items-center gap-0.5', className)}>
      <IconButton
        label="Previous month"
        disabled={monthIndex === 0}
        onClick={() => setMonthIndex(monthIndex - 1)}
        className="size-7 disabled:opacity-30"
      >
        <ChevronLeft size={15} />
      </IconButton>
      <button
        onClick={() => setMonthIndex(CURRENT_MONTH_INDEX)}
        className="min-w-[124px] rounded-full px-2 py-1 text-center text-[12.5px] font-medium text-ink transition-colors hover:bg-canvas-2"
      >
        {view.month.label}
      </button>
      <IconButton
        label="Next month"
        disabled={monthIndex === MONTHS.length - 1}
        onClick={() => setMonthIndex(monthIndex + 1)}
        className="size-7 disabled:opacity-30"
      >
        <ChevronRight size={15} />
      </IconButton>
    </div>
  )
}

/* ------------------------------------------------------------ mobile tabs */

function MobileTabs({ onAdd }: { onAdd: () => void }) {
  const { pathname } = useLocation()
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden">
      <div className="grid grid-cols-5 items-end px-1 pb-1 pt-1.5">
        <TabLink to="/" label="Home" icon={LayoutDashboard} active={isActive('/')} />
        <TabLink to="/budget" label="Budget" icon={Wallet} active={isActive('/budget')} />
        <div className="flex justify-center">
          <button
            onClick={onAdd}
            aria-label="Add transaction"
            className="-mt-5 grid size-12 place-items-center rounded-full bg-ink text-canvas shadow-[0_6px_18px_-4px_rgba(0,0,0,0.45)] ring-4 ring-canvas transition-transform active:scale-95"
          >
            <Plus size={20} />
          </button>
        </div>
        <TabLink to="/accounts" label="Accounts" icon={Landmark} active={isActive('/accounts')} />
        <TabLink to="/reports" label="Reports" icon={BarChart3} active={isActive('/reports')} />
      </div>
    </nav>
  )
}

function TabLink({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string
  label: string
  icon: typeof Wallet
  active: boolean
}) {
  return (
    <Link
      to={to}
      className={clsx(
        'flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] transition-colors',
        active ? 'text-ink' : 'text-muted',
      )}
    >
      <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
      <span className={active ? 'font-medium' : ''}>{label}</span>
    </Link>
  )
}

/* ---------------------------------------------------------- command palette */

function CommandPalette({
  open,
  onClose,
  onQuickAdd,
}: {
  open: boolean
  onClose: () => void
  onQuickAdd: () => void
}) {
  const navigate = useNavigate()
  const { toggleTheme, autoAssign, coverOverspending, view } = useStore()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
    }
  }, [open])

  const commands = useMemo(
    () => [
      ...NAV.map((n) => ({
        id: `nav-${n.to}`,
        label: `Go to ${n.label}`,
        group: 'Navigate',
        icon: n.icon,
        run: () => navigate(n.to),
      })),
      {
        id: 'add',
        label: 'Add a transaction',
        group: 'Actions',
        icon: Plus,
        run: onQuickAdd,
      },
      {
        id: 'assign',
        label: 'Auto-assign to targets',
        group: 'Actions',
        icon: Wand2,
        run: autoAssign,
      },
      {
        id: 'cover',
        label: `Cover overspending (${money(
          view.overspent.reduce((a, r) => a - r.available, 0),
          { cents: false },
        )})`,
        group: 'Actions',
        icon: CornerDownLeft,
        run: coverOverspending,
      },
      {
        id: 'theme',
        label: 'Toggle dark mode',
        group: 'Actions',
        icon: Moon,
        run: toggleTheme,
      },
    ],
    [navigate, onQuickAdd, autoAssign, coverOverspending, toggleTheme, view.overspent],
  )

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null

  function run(index: number) {
    filtered[index]?.run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-ink/20 backdrop-blur-[2px] dark:bg-black/60"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="animate-pop relative w-full max-w-[520px] overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-pop)]"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Search size={16} className="text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, filtered.length - 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              }
              if (e.key === 'Enter') {
                e.preventDefault()
                run(active)
              }
              if (e.key === 'Escape') onClose()
            }}
            placeholder="Search or jump to…"
            className="h-12 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-faint"
          />
          <kbd className="rounded-[5px] border border-line bg-canvas px-1.5 py-0.5 text-[10px] text-faint">
            esc
          </kbd>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {filtered.length === 0 && (
            <div className="px-3 py-6 text-center text-[12.5px] text-muted">No results</div>
          )}
          {filtered.map((c, i) => {
            const Icon = c.icon
            return (
              <button
                key={c.id}
                onMouseEnter={() => setActive(i)}
                onClick={() => run(i)}
                className={clsx(
                  'flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-left text-[13px]',
                  i === active ? 'bg-canvas-2 text-ink' : 'text-ink-2',
                )}
              >
                <Icon size={15} className="text-muted" />
                <span className="flex-1">{c.label}</span>
                {i === active && <CornerDownLeft size={12} className="text-faint" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- quick add */

function QuickAdd({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addTxn } = useStore()
  const [amount, setAmount] = useState('')
  const [payee, setPayee] = useState('')
  const [categoryId, setCategoryId] = useState('groceries')
  const [accountId, setAccountId] = useState('checking')
  const [outflow, setOutflow] = useState(true)

  function reset() {
    setAmount('')
    setPayee('')
    setOutflow(true)
  }

  function submit() {
    const parsed = Math.abs(Number.parseFloat(amount.replace(/[^0-9.]/g, '')))
    if (!parsed || Number.isNaN(parsed)) return
    addTxn({
      date: new Date().toISOString().slice(0, 10),
      payee: payee.trim() || 'Untitled payee',
      categoryId,
      accountId,
      amount: outflow ? -parsed : parsed,
      cleared: false,
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add transaction"
      description="Newest first, straight into the account register."
    >
      <div className="space-y-3.5">
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <Field label="Amount">
            <TextInput
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="0.00"
              inputMode="decimal"
              className="tnum h-11 text-[18px]"
            />
          </Field>
          <Field label="Direction">
            <div className="flex h-11 rounded-[10px] border border-line bg-surface p-0.5">
              {[
                { v: true, label: 'Out' },
                { v: false, label: 'In' },
              ].map((o) => (
                <button
                  key={String(o.v)}
                  onClick={() => setOutflow(o.v)}
                  className={clsx(
                    'rounded-lg px-3 text-[12px] font-medium transition-colors',
                    outflow === o.v ? 'bg-ink text-canvas' : 'text-muted hover:text-ink',
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </Field>
        </div>

        <Field label="Payee">
          <TextInput
            value={payee}
            onChange={(e) => setPayee(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="e.g. Whole Foods Market"
          />
        </Field>

        <div className="grid grid-cols-2 gap-2">
          <Field label="Category">
            <Select
              value={categoryId}
              onChange={setCategoryId}
              options={CATEGORY_DEFS.map((c) => ({ value: c.id, label: c.name }))}
            />
          </Field>
          <Field label="Account">
            <Select
              value={accountId}
              onChange={setAccountId}
              options={ACCOUNTS.map((a) => ({ value: a.id, label: a.name }))}
            />
          </Field>
        </div>

        {categoryId && (
          <div className="flex items-center gap-2 rounded-lg bg-canvas-2 px-2.5 py-2">
            <span className="text-[11px] text-muted">Lands in</span>
            <CategoryChip
              color={CATEGORY_DEFS.find((c) => c.id === categoryId)?.color ?? '#6b7c93'}
            >
              {CATEGORY_DEFS.find((c) => c.id === categoryId)?.name}
            </CategoryChip>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Save transaction
          </Button>
        </div>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ misc */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode
  title: string
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <div className="label-xs mb-2">{eyebrow}</div>}
        <h1 className="font-display text-[30px] leading-[1.05] tracking-tight sm:text-[36px]">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-[52ch] text-[12.5px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  )
}
