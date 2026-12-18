import { clsx } from 'clsx'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  PencilLine,
  RotateCcw,
  Wand2,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Card,
  Dot,
  FilterChip,
  InlineAmount,
  Money,
  ProgressBar,
  heroSurface,
} from '../components/ui'
import { CURRENT_MONTH_INDEX, MONTHS, targetProgress } from '../lib/data'
import { money, percent, smartMoney } from '../lib/format'
import {
  barTone,
  matchesFilter,
  rowState,
  targetInfo,
  type PlanFilter,
} from '../lib/plan'
import { useStore } from '../lib/store'
import type { Row } from '../lib/types'

/* YNAB-style plan row: the target lives inside the category cell, so the grid
   only needs Assigned · Activity · Available alongside it. */
const GRID = 'grid grid-cols-[minmax(0,1fr)_108px_100px_136px] items-center gap-3 px-4'

const FILTERS: Array<{ value: PlanFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'underfunded', label: 'Underfunded' },
  { value: 'overfunded', label: 'Overfunded' },
  { value: 'available', label: 'Money available' },
]

const TONE_TEXT = { neg: 'text-neg', warn: 'text-warn', muted: 'text-muted' } as const

/* -------------------------------------------------------------------- page */

export function BudgetPage() {
  const { view, monthIndex, setMonthIndex, setAssigned, note, setNote } = useStore()
  const [filter, setFilter] = useState<PlanFilter>('all')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const counts = useMemo(
    () => ({
      all: view.rows.length,
      underfunded: view.rows.filter((r) => matchesFilter(r, 'underfunded')).length,
      overfunded: view.rows.filter((r) => matchesFilter(r, 'overfunded')).length,
      available: view.rows.filter((r) => matchesFilter(r, 'available')).length,
    }),
    [view.rows],
  )

  const groups = view.groups
    .map((g) => ({ ...g, rows: g.rows.filter((r) => matchesFilter(r, filter)) }))
    .filter((g) => g.rows.length > 0)

  const filterLabel = FILTERS.find((f) => f.value === filter)?.label ?? ''

  return (
    <>
      {/* ------------------------------------------------ month header */}
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              aria-label="Previous month"
              disabled={monthIndex === 0}
              onClick={() => setMonthIndex(monthIndex - 1)}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>
            <h1 className="font-display text-[32px] leading-none tracking-tight sm:text-[42px]">
              {view.month.label}
            </h1>
            <button
              aria-label="Next month"
              disabled={monthIndex === MONTHS.length - 1}
              onClick={() => setMonthIndex(monthIndex + 1)}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-2 pl-1">
            <PencilLine size={12} className="shrink-0 text-faint" />
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note for this month…"
              aria-label="Month note"
              className="w-full max-w-[340px] bg-transparent text-[12.5px] text-ink-2 outline-none placeholder:text-faint"
            />
          </div>
        </div>

        {monthIndex === CURRENT_MONTH_INDEX ? (
          <span className="pb-1 text-[12px] text-muted">13 days left this month</span>
        ) : (
          <button
            onClick={() => setMonthIndex(CURRENT_MONTH_INDEX)}
            className="mb-0.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
          >
            Back to {MONTHS[CURRENT_MONTH_INDEX].label.split(' ')[0]}
          </button>
        )}
      </header>

      <PlanHero />

      {/* ------------------------------------------------------ filters */}
      <div className="mb-3 flex items-center gap-2">
        <div className="-mx-4 flex flex-1 items-center gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          {FILTERS.map((f) => (
            <FilterChip
              key={f.value}
              active={filter === f.value}
              count={counts[f.value]}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <Card className="px-6 py-12 text-center">
          <p className="text-[13px] text-muted">
            Nothing is {filterLabel.toLowerCase()} this month.
          </p>
          <button
            onClick={() => setFilter('all')}
            className="mt-2 text-[12.5px] font-medium text-ink underline underline-offset-4"
          >
            Show all categories
          </button>
        </Card>
      ) : (
        <>
          {/* -------------------------------------- desktop plan table */}
          <Card className="hidden overflow-hidden md:block">
            <div className={clsx(GRID, 'border-b border-line bg-surface-2/70 py-2.5')}>
              <div className="label-xs">Category</div>
              <div className="label-xs text-right">Assigned</div>
              <div className="label-xs text-right">Activity</div>
              <div className="label-xs text-right">Available</div>
            </div>

            {groups.map((group) => {
              const isCollapsed = collapsed[group.id]
              return (
                <div key={group.id}>
                  <button
                    onClick={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}
                    aria-expanded={!isCollapsed}
                    className={clsx(
                      GRID,
                      'w-full border-b border-line bg-canvas-2/45 py-2.5 text-left transition-colors hover:bg-canvas-2',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight
                        size={13}
                        className={clsx(
                          'text-muted transition-transform duration-200',
                          !isCollapsed && 'rotate-90',
                        )}
                      />
                      <Dot color={group.color} size={6} />
                      <span className="text-[12.5px] font-semibold tracking-tight">
                        {group.name}
                      </span>
                      <span className="tnum ml-0.5 text-[10.5px] text-faint">{group.rows.length}</span>
                    </div>
                    <div className="tnum text-right text-[11.5px] text-muted">
                      {money(group.assigned, { cents: false })}
                    </div>
                    <div className="tnum text-right text-[11.5px] text-muted">
                      {money(group.activity, { cents: false })}
                    </div>
                    <div
                      className={clsx(
                        'tnum text-right text-[12px] font-medium',
                        group.available < -0.005 && 'text-neg',
                      )}
                    >
                      {money(group.available, { cents: false })}
                    </div>
                  </button>

                  {!isCollapsed &&
                    group.rows.map((row) => (
                      <BudgetRow
                        key={row.id}
                        row={row}
                        onAssign={(value) => setAssigned(row.id, value)}
                      />
                    ))}
                </div>
              )
            })}

            <div className={clsx(GRID, 'bg-surface-2/70 py-3')}>
              <div className="text-[12px] font-medium">Total</div>
              <div className="tnum text-right text-[12px] font-medium">
                {money(view.totals.assigned, { cents: false })}
              </div>
              <div className="tnum text-right text-[12px] font-medium">
                {money(view.totals.activity, { cents: false })}
              </div>
              <div className="tnum text-right text-[13px] font-semibold">
                {money(view.totals.available, { cents: false })}
              </div>
            </div>
          </Card>

          {/* ------------------------------------------ mobile plan cards */}
          <div className="space-y-3 md:hidden">
            {groups.map((group) => (
              <Card key={group.id} className="overflow-hidden">
                <div className="flex items-center justify-between bg-canvas-2/60 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <Dot color={group.color} size={6} />
                    <span className="text-[12.5px] font-semibold">{group.name}</span>
                    <span className="tnum text-[10.5px] text-faint">{group.rows.length}</span>
                  </div>
                  <div className="text-right leading-tight">
                    <div className="text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted">
                      Available to spend
                    </div>
                    <div
                      className={clsx(
                        'tnum text-[12.5px] font-semibold',
                        group.available < -0.005 && 'text-neg',
                      )}
                    >
                      {money(group.available, { cents: false })}
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-line/70">
                  {group.rows.map((row) => (
                    <MobileRow
                      key={row.id}
                      row={row}
                      onAssign={(value) => setAssigned(row.id, value)}
                    />
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <p className="mt-4 hidden text-[11px] text-faint md:block">
        Click any assigned amount to edit it. Targets are funded when you press Assign.
      </p>
    </>
  )
}

/* ------------------------------------------------------------ plan hero */

function PlanHero() {
  const { view, autoAssign, coverOverspending, resetMonth, hasOverrides } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function onDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [menuOpen])

  const ready = view.readyToAssign
  const positive = ready > 0.005
  const negative = ready < -0.005
  const overspentTotal = view.overspent.reduce((acc, r) => acc - r.available, 0)
  const share =
    view.month.income > 0 ? Math.min(1, view.totals.assigned / view.month.income) : 0

  return (
    <section
      className="relative mb-4 rounded-2xl p-5 shadow-[var(--shadow-card)] sm:p-6"
      style={heroSurface(ready)}
    >
      {/* decorative glow is clipped here so the Assign menu can overflow the card */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div
          className="absolute -right-24 -top-28 size-72 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.13), transparent 65%)',
          }}
        />
      </div>
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="text-[10.5px] font-medium uppercase leading-none tracking-[0.13em] opacity-70">
            Ready to assign
          </div>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="tnum font-display text-[46px] leading-none tracking-tight sm:text-[54px]">
              {money(ready, { cents: false })}
            </span>
            <span className="text-[12.5px] opacity-80">
              {positive
                ? 'What’s it for?'
                : negative
                  ? 'You’ve assigned more than you have.'
                  : 'Every dollar has a job.'}
            </span>
          </div>
          {overspentTotal > 0 && (
            <button
              onClick={coverOverspending}
              className="mt-2.5 inline-flex items-center gap-1.5 text-left text-[12px] underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
            >
              <CircleAlert size={13} className="shrink-0" />
              {view.overspent.map((r) => r.name).join(', ')}{' '}
              {view.overspent.length === 1 ? 'is' : 'are'} {money(overspentTotal)} over — cover it
            </button>
          )}
        </div>

        <div className="relative flex shrink-0 items-center" ref={menuRef}>
          <div className="flex items-center overflow-hidden rounded-full bg-[#f7f3e7] text-[#1c2b22] shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
            <button
              onClick={autoAssign}
              disabled={!positive}
              className="inline-flex h-10 items-center gap-1.5 pl-4 pr-3 text-[13px] font-semibold transition-colors hover:bg-white disabled:opacity-45"
            >
              <Wand2 size={14} /> Assign
            </button>
            <span className="h-5 w-px bg-black/10" />
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More assign options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="grid h-10 w-9 place-items-center transition-colors hover:bg-white"
            >
              <ChevronDown
                size={15}
                className={clsx('transition-transform', menuOpen && 'rotate-180')}
              />
            </button>
          </div>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-30 mt-2 w-[268px] rounded-xl border border-line bg-surface p-1.5 text-ink shadow-[var(--shadow-pop)]"
            >
              <MenuButton
                icon={Wand2}
                label="Fund underfunded targets"
                disabled={!positive}
                onClick={() => {
                  autoAssign()
                  setMenuOpen(false)
                }}
              />
              <MenuButton
                icon={CircleAlert}
                label={
                  overspentTotal > 0
                    ? `Cover overspending (${money(overspentTotal)})`
                    : 'Nothing overspent'
                }
                disabled={overspentTotal <= 0}
                onClick={() => {
                  coverOverspending()
                  setMenuOpen(false)
                }}
              />
              {hasOverrides && (
                <>
                  <div className="my-1 border-t border-line" />
                  <MenuButton
                    icon={RotateCcw}
                    label="Reset this month"
                    onClick={() => {
                      resetMonth()
                      setMenuOpen(false)
                    }}
                  />
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="relative mt-5 flex items-center gap-3">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-white/85 transition-[width] duration-500"
            style={{ width: `${share * 100}%` }}
          />
        </div>
        <span className="tnum shrink-0 text-[11px] opacity-75">
          {percent(share)} assigned · {money(view.totals.assigned, { cents: false })} of{' '}
          {money(view.month.income, { cents: false })}
        </span>
      </div>
    </section>
  )
}

function MenuButton({
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-left text-[12.5px] text-ink-2 transition-colors hover:bg-canvas-2 hover:text-ink disabled:pointer-events-none disabled:opacity-40"
    >
      <Icon size={14} className="shrink-0 text-muted" />
      <span className="flex-1">{label}</span>
    </button>
  )
}

/* ------------------------------------------------------------- available */

function AvailablePill({ row, small }: { row: Row; small?: boolean }) {
  const state = rowState(row)
  const Icon = state === 'over' ? CircleAlert : state === 'underfunded' ? Clock : null

  // Zero and on-track needs no surface — keep the column quiet.
  if (state === 'empty') {
    return (
      <span
        className={clsx(
          'tnum shrink-0 text-[12.5px] font-medium text-muted',
          small ? 'px-1' : 'px-3',
        )}
      >
        {smartMoney(row.available)}
      </span>
    )
  }

  return (
    <span
      className={clsx(
        'tnum inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold',
        small ? 'h-7 px-2.5 text-[12.5px]' : 'h-8 px-3 text-[12.5px]',
        state === 'over' && 'bg-neg-soft text-neg',
        state === 'underfunded' && 'bg-warn-soft text-warn',
        state === 'funded' && 'bg-pos-soft text-pos',
      )}
    >
      {Icon && <Icon size={12} strokeWidth={2.3} className="shrink-0" />}
      {smartMoney(row.available)}
    </span>
  )
}

/* ------------------------------------------------------------- desktop row */

function BudgetRow({ row, onAssign }: { row: Row; onAssign: (value: number) => void }) {
  const info = targetInfo(row)
  const progress = targetProgress(row)

  return (
    <div
      className={clsx(
        GRID,
        'border-b border-line/70 transition-colors hover:bg-surface-2/70',
      )}
    >
      <div className="min-w-0 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="w-[18px] shrink-0 text-center text-[14px] leading-none"
              aria-hidden
            >
              {row.emoji}
            </span>
            <span className="truncate text-[13px] font-medium text-ink">{row.name}</span>
          </div>
          {info && (
            <span className={clsx('tnum shrink-0 text-[11px]', TONE_TEXT[info.tone])}>
              {info.text}
            </span>
          )}
        </div>
        {row.target && progress !== null && (
          <div className="mt-2 pl-[26px]">
            <ProgressBar
              value={progress}
              height={4}
              tone={barTone(row)}
              className={clsx(barTone(row) === 'pos' && 'opacity-55')}
            />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <InlineAmount
          value={row.assigned}
          onCommit={onAssign}
          ariaLabel={`Assigned to ${row.name}`}
          className="w-full text-[13px] font-medium text-ink"
        />
      </div>

      <div className="text-right">
        <Money
          value={row.activity}
          cents={!Number.isInteger(row.activity)}
          tone="muted"
          className="text-[12.5px]"
        />
      </div>

      <div className="flex justify-end">
        <AvailablePill row={row} />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- mobile row */

function MobileRow({ row, onAssign }: { row: Row; onAssign: (value: number) => void }) {
  const info = targetInfo(row)
  const progress = targetProgress(row)

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="w-[20px] shrink-0 text-center text-[16px] leading-none"
            aria-hidden
          >
            {row.emoji}
          </span>
          <span className="truncate text-[13.5px] font-medium text-ink">{row.name}</span>
        </div>
        <AvailablePill row={row} small />
      </div>

      {row.target && progress !== null && (
        <div className="mt-2 pl-[28px]">
          <ProgressBar
            value={progress}
            height={4}
            tone={barTone(row)}
            className={clsx(barTone(row) === 'pos' && 'opacity-55')}
          />
        </div>
      )}

      <div className="mt-1.5 flex items-center justify-between gap-3 pl-[28px]">
        <span
          className={clsx(
            'min-w-0 truncate text-[11px]',
            info ? TONE_TEXT[info.tone] : 'text-muted',
          )}
        >
          {info ? info.text : `${money(row.activity, { cents: false })} activity`}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted">
          Assigned
          <InlineAmount
            value={row.assigned}
            onCommit={onAssign}
            ariaLabel={`Assigned to ${row.name}`}
            className="w-[58px] text-[11.5px] font-medium text-ink-2"
          />
        </span>
      </div>
    </div>
  )
}
