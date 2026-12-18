import { clsx } from 'clsx'
import { ChevronRight, CircleAlert, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { MonthStepper, PageHeader } from '../components/AppShell'
import {
  Button,
  Card,
  Dot,
  InlineAmount,
  Money,
  Pill,
  ProgressBar,
  SectionLabel,
} from '../components/ui'
import { targetProgress } from '../lib/data'
import { money, smartMoney } from '../lib/format'
import { useStore } from '../lib/store'
import type { Row, Target } from '../lib/types'

const GRID =
  'grid grid-cols-[minmax(0,1fr)_146px_116px_112px_144px] items-center gap-3 px-4'

function targetText(target?: Target) {
  if (!target) return null
  return `${money(target.amount, { cents: false })}/mo`
}

export function BudgetPage() {
  const { view, setAssigned, coverOverspending, autoAssign } = useStore()
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const overspentTotal = view.overspent.reduce((acc, r) => acc - r.available, 0)
  const underfundedTotal = view.underfunded.reduce(
    (acc, r) => acc + Math.max(0, (r.target?.amount ?? 0) - r.assigned),
    0,
  )
  const ready = view.readyToAssign

  return (
    <>
      <PageHeader
        eyebrow={`${view.month.label} · envelopes`}
        title="Budget"
        description="Give every dollar a job. Available balances roll over automatically."
        actions={<MonthStepper className="lg:hidden" />}
      />

      {/* ------------------------------------------------------ summary */}
      <Card className="mb-3.5 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div>
            <SectionLabel>Ready to assign</SectionLabel>
            <div
              className={clsx(
                'tnum mt-1.5 font-display text-[32px] leading-none tracking-tight',
                ready < -0.005 && 'text-neg',
              )}
            >
              {money(ready)}
            </div>
          </div>
          <div className="hidden h-10 w-px bg-line sm:block" />
          <dl className="flex gap-5 sm:gap-7">
            <div>
              <dt className="label-xs">Income</dt>
              <dd className="tnum mt-1.5 text-[13px]">{money(view.month.income, { cents: false })}</dd>
            </div>
            <div>
              <dt className="label-xs">Assigned</dt>
              <dd className="tnum mt-1.5 text-[13px]">{money(view.totals.assigned, { cents: false })}</dd>
            </div>
            <div>
              <dt className="label-xs">Activity</dt>
              <dd className="tnum mt-1.5 text-[13px]">{money(view.totals.activity, { cents: false })}</dd>
            </div>
          </dl>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="primary" onClick={autoAssign} className="w-full sm:w-auto">
            <Wand2 size={14} /> Auto-assign
          </Button>
        </div>
      </Card>

      {/* ------------------------------------------------------- alerts */}
      <div className="mb-3.5 space-y-2">
        {view.overspent.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-neg/25 bg-neg-soft px-4 py-3">
            <CircleAlert size={16} className="shrink-0 text-neg" />
            <p className="flex-1 text-[12px] leading-relaxed text-ink">
              <span className="font-medium">{view.overspent.map((r) => r.name).join(', ')}</span>{' '}
              {view.overspent.length === 1 ? 'is' : 'are'} over by{' '}
              <span className="tnum font-medium">{money(overspentTotal)}</span>. Cover it now so it
              doesn’t roll into next month.
            </p>
            <Button size="sm" variant="primary" onClick={coverOverspending}>
              Cover {money(overspentTotal)}
            </Button>
          </div>
        )}
        {view.underfunded.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warn/25 bg-warn-soft px-4 py-3">
            <span className="size-1.5 shrink-0 rounded-full bg-warn" />
            <p className="flex-1 text-[12px] leading-relaxed text-ink">
              <span className="font-medium">
                {view.underfunded.map((r) => r.name).join(', ')}
              </span>{' '}
              {view.underfunded.length === 1 ? 'is' : 'are'} underfunded by{' '}
              <span className="tnum font-medium">{money(underfundedTotal)}</span> this month.
            </p>
            <Button size="sm" onClick={autoAssign} disabled={ready <= 0.005}>
              Fund {money(Math.min(underfundedTotal, Math.max(0, ready)), { cents: false })}
            </Button>
          </div>
        )}
      </div>

      {/* ------------------------------------------------ desktop table */}
      <Card className="hidden overflow-hidden md:block">
        <div className={clsx(GRID, 'border-b border-line bg-surface-2/70 py-2.5')}>
          <div className="label-xs">Category</div>
          <div className="label-xs">Target</div>
          <div className="label-xs text-right">Assigned</div>
          <div className="label-xs text-right">Activity</div>
          <div className="label-xs text-right">Available</div>
        </div>

        {view.groups.map((group) => {
          const isCollapsed = collapsed[group.id]
          return (
            <div key={group.id}>
              <button
                onClick={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}
                className={clsx(
                  GRID,
                  'w-full border-b border-line bg-canvas-2/45 py-2.5 text-left transition-colors hover:bg-canvas-2',
                )}
                aria-expanded={!isCollapsed}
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
                  <span className="text-[12.5px] font-medium tracking-tight">{group.name}</span>
                  <span className="tnum ml-0.5 text-[10.5px] text-faint">{group.rows.length}</span>
                </div>
                <div />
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

        <div className={clsx(GRID, 'border-t border-line bg-surface-2/70 py-3')}>
          <div className="text-[12px] font-medium">Total</div>
          <div />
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

      {/* ------------------------------------------------- mobile cards */}
      <div className="space-y-3 md:hidden">
        {view.groups.map((group) => (
          <Card key={group.id} className="overflow-hidden">
            <div className="flex items-center justify-between bg-canvas-2/60 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Dot color={group.color} size={6} />
                <span className="text-[12px] font-medium">{group.name}</span>
                <span className="tnum text-[10.5px] text-faint">{group.rows.length}</span>
              </div>
              <span
                className={clsx(
                  'tnum text-[12px] font-medium',
                  group.available < -0.005 && 'text-neg',
                )}
              >
                {money(group.available, { cents: false })}
              </span>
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
        <div className="flex items-center justify-between px-1 pt-1 text-[11px] text-muted">
          <span>Tap an assigned amount to edit it.</span>
          <span className="tnum">
            Available {money(view.totals.available, { cents: false })}
          </span>
        </div>
      </div>

      <p className="mt-4 hidden text-[11px] text-faint md:block">
        Click any assigned amount to edit it. Targets are funded when you auto-assign.
      </p>
    </>
  )
}

/* ------------------------------------------------------------- desktop row */

function BudgetRow({ row, onAssign }: { row: Row; onAssign: (value: number) => void }) {
  const over = row.available < -0.005
  const progress = targetProgress(row)
  const unfunded =
    row.target && row.target.cadence !== 'payoff'
      ? Math.max(0, row.target.amount - row.assigned)
      : 0
  const showUnfunded = unfunded > 0.005 && !over
  const targetMet = progress !== null && progress >= 0.999

  return (
    <div className={clsx(GRID, 'h-[55px] border-b border-line/70 transition-colors hover:bg-surface-2/70')}>
      <div className="flex min-w-0 items-center gap-2.5">
        <Dot color={row.color} />
        <div className="min-w-0">
          <div className="truncate text-[13px] text-ink">{row.name}</div>
          {(over || showUnfunded) && (
            <div className={clsx('mt-0.5 truncate text-[10.5px]', over ? 'text-neg' : 'text-warn')}>
              {over
                ? `Over by ${money(-row.available)}`
                : `Needs ${money(unfunded)} to hit target`}
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0">
        {row.target ? (
          <>
            <div className="tnum text-[11.5px] text-ink-2">
              {targetText(row.target)}
              {row.target.cadence === 'by-date' && row.target.due && (
                <span className="text-faint"> · {row.target.due}</span>
              )}
            </div>
            <div className="mt-1.5">
              <ProgressBar
                value={progress ?? 0}
                height={3}
                tone={over ? 'neg' : targetMet ? 'pos' : 'muted'}
                className="w-20"
              />
            </div>
          </>
        ) : (
          <span className="text-[12px] text-faint">—</span>
        )}
      </div>

      <div className="flex justify-end">
        <InlineAmount
          value={row.assigned}
          onCommit={onAssign}
          ariaLabel={`Assigned to ${row.name}`}
          className="w-full text-[13px] text-ink"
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
        <span
          className={clsx(
            'tnum inline-flex h-7 items-center rounded-full px-2.5 text-[12.5px] font-semibold',
            over
              ? 'bg-neg-soft text-neg'
              : row.available < 0.005
                ? 'text-muted'
                : 'text-ink',
          )}
        >
          {smartMoney(row.available)}
        </span>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- mobile row */

function MobileRow({ row, onAssign }: { row: Row; onAssign: (value: number) => void }) {
  const over = row.available < -0.005
  const progress = targetProgress(row)
  const unfunded =
    row.target && row.target.cadence !== 'payoff'
      ? Math.max(0, row.target.amount - row.assigned)
      : 0

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Dot color={row.color} />
          <div className="min-w-0">
            <div className="truncate text-[13px]">{row.name}</div>
            {over && <div className="text-[10.5px] text-neg">Over by {money(-row.available)}</div>}
            {!over && unfunded > 0.005 && (
              <div className="text-[10.5px] text-warn">Needs {money(unfunded)}</div>
            )}
          </div>
        </div>
        <span
          className={clsx(
            'tnum shrink-0 rounded-full text-[14px] font-semibold',
            over ? 'bg-neg-soft px-2.5 py-0.5 text-neg' : row.available < 0.005 ? 'text-muted' : 'text-ink',
          )}
        >
          {smartMoney(row.available)}
        </span>
      </div>

      <div className="mt-1.5 flex items-center gap-2 pl-[17px]">
        <span className="text-[11px] text-muted">Assigned</span>
        <InlineAmount
          value={row.assigned}
          onCommit={onAssign}
          ariaLabel={`Assigned to ${row.name}`}
          className="w-[62px] text-[11.5px] font-medium text-ink-2"
        />
        <span className="ml-auto flex items-center gap-2">
          {row.target && (
            <ProgressBar
              value={progress ?? 0}
              height={3}
              tone={over ? 'neg' : (progress ?? 0) >= 0.999 ? 'pos' : 'ink'}
              className="w-12"
            />
          )}
          <Pill>{row.target ? targetText(row.target) : 'No target'}</Pill>
        </span>
      </div>
    </div>
  )
}
