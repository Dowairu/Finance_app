import { clsx } from 'clsx'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CircleAlert,
  Sparkles,
  TrendingUp,
  Wand2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/AppShell'
import { AreaChart, Sparkline, SpendingBars } from '../components/charts'
import {
  Button,
  Card,
  CategoryChip,
  Dot,
  Money,
  Pill,
  ProgressBar,
  SectionLabel,
} from '../components/ui'
import {
  ACCOUNT_BY_ID,
  AGE_OF_MONEY,
  CATEGORY_BY_ID,
  NET_WORTH,
  NET_WORTH_SERIES,
  UPCOMING_BILLS,
  spendingByGroup,
} from '../lib/data'
import { formatDate, formatLongDate, money, percent } from '../lib/format'
import { useStore } from '../lib/store'

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function Dashboard() {
  const { view, txns, autoAssign, coverOverspending } = useStore()

  const assignedShare = view.totals.assigned / view.month.income
  const spent = Math.abs(view.totals.activity)
  const overspentTotal = view.overspent.reduce((acc, r) => acc - r.available, 0)
  const spending = spendingByGroup(view)
  const recent = txns.slice(0, 6)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <PageHeader
        eyebrow={formatLongDate('2026-12-18')}
        title={`${greeting}, Jordan`}
        description={
          view.readyToAssign > 0
            ? `You still have ${money(view.readyToAssign, { cents: false })} to give a job this month.`
            : 'Every dollar has a job. Nice work.'
        }
        actions={
          <span className="hidden sm:block">
            <Button variant="primary" onClick={autoAssign}>
              <Wand2 size={14} /> Assign to targets
            </Button>
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* ------------------------------------------------ ready to assign */}
        <Card className="grain relative overflow-hidden p-5 sm:p-6 lg:col-span-7">
          <div
            className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full"
            style={{
              background:
                'radial-gradient(circle, color-mix(in srgb, var(--ink) 7%, transparent), transparent 68%)',
            }}
          />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div>
                <SectionLabel>Ready to assign</SectionLabel>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span
                    className={clsx(
                      'tnum font-display text-[44px] leading-none tracking-tight sm:text-[56px]',
                      view.readyToAssign < 0 && 'text-neg',
                    )}
                  >
                    {money(view.readyToAssign, { cents: false })}
                  </span>
                </div>
                <p className="mt-2 text-[12px] text-muted">
                  of {money(view.month.income, { cents: false })} income this month
                </p>
              </div>
              <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                {view.overspent.length > 0 && (
                  <Pill tone="neg">
                    <CircleAlert size={11} /> {view.overspent.length} over
                  </Pill>
                )}
                {view.underfunded.length > 0 && (
                  <Pill tone="warn">{view.underfunded.length} underfunded</Pill>
                )}
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-baseline justify-between text-[11px]">
                <span className="text-muted">
                  <span className="font-medium text-ink">{percent(assignedShare)}</span> of income
                  assigned
                </span>
                <span className="tnum text-faint">
                  {money(view.totals.assigned, { cents: false })} /{' '}
                  {money(view.month.income, { cents: false })}
                </span>
              </div>
              <ProgressBar value={assignedShare} height={6} />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button variant="primary" size="sm" onClick={autoAssign}>
                <Sparkles size={13} /> Auto-assign
              </Button>
              {overspentTotal > 0 && (
                <Button size="sm" onClick={coverOverspending}>
                  <CircleAlert size={13} /> Cover {money(overspentTotal)} over
                </Button>
              )}
              <Link
                to="/budget"
                className="ml-auto flex items-center gap-1 text-[12px] font-medium text-ink-2 transition-colors hover:text-ink"
              >
                Open budget <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </Card>

        {/* --------------------------------------------------------- stats */}
        <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
          <Stat
            label="Net worth"
            value={money(NET_WORTH, { cents: false })}
            note={
              <span className="flex items-center gap-1 text-pos">
                <TrendingUp size={11} /> 2.4% this month
              </span>
            }
            spark={NET_WORTH_SERIES.slice(-8)}
          />
          <Stat
            label="Spent"
            value={money(spent, { cents: false })}
            note={`${percent(spent / view.month.income)} of income`}
          />
          <Stat
            label="Age of money"
            value={`${AGE_OF_MONEY} days`}
            note="Comfortably ahead"
          />
          <Stat
            label="Income"
            value={money(view.month.income, { cents: false })}
            note="2 paychecks cleared"
          />
        </div>

        {/* ----------------------------------------------------- net worth */}
        <Card className="p-5 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <SectionLabel>Net worth</SectionLabel>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tnum font-display text-[28px] leading-none tracking-tight">
                  {money(NET_WORTH, { cents: false })}
                </span>
                <Pill tone="pos">
                  <ArrowUpRight size={11} /> $12.8k this year
                </Pill>
              </div>
            </div>
            <div className="text-right text-[11px] leading-relaxed text-muted">
              <div>Assets {money(450294, { cents: false })}</div>
              <div>Liabilities {money(-214500, { cents: false })}</div>
            </div>
          </div>
          <AreaChart data={NET_WORTH_SERIES} labels={MONTH_LABELS} height={196} />
        </Card>

        {/* ------------------------------------------------------ spending */}
        <Card className="p-5 lg:col-span-4">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <SectionLabel>Where it went</SectionLabel>
              <div className="mt-1.5 text-[12px] text-muted">December so far</div>
            </div>
            <Link to="/reports" className="text-[11.5px] text-muted hover:text-ink">
              Reports
            </Link>
          </div>
          <SpendingBars data={spending} total={spent} />
        </Card>

        {/* --------------------------------------------------------- bills */}
        <Card className="p-5 lg:col-span-5">
          <div className="mb-1 flex items-start justify-between">
            <div>
              <SectionLabel>Upcoming</SectionLabel>
              <div className="mt-1.5 text-[12px] text-muted">Next 16 days</div>
            </div>
            <CalendarClock size={16} className="text-faint" />
          </div>
          <div className="mt-3 divide-y divide-line">
            {UPCOMING_BILLS.map((bill) => {
              const cat = CATEGORY_BY_ID.get(bill.categoryId)
              return (
                <div key={bill.id} className="flex items-center gap-3 py-2.5">
                  <div className="w-10 shrink-0 text-center">
                    <div className="text-[10px] uppercase tracking-wide text-faint">
                      {formatDate(bill.due).split(' ')[0]}
                    </div>
                    <div className="tnum text-[15px] font-medium leading-tight">
                      {formatDate(bill.due).split(' ')[1]}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-medium">{bill.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      {cat && <Dot color={cat.color} size={5} />}
                      <span className="truncate text-[10.5px] text-muted">{cat?.name}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="tnum text-[12.5px] font-medium">{money(bill.amount)}</div>
                    <div className="text-[10px] text-faint">in {bill.daysUntil}d</div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* -------------------------------------------------- transactions */}
        <Card className="overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between px-5 pb-2 pt-5">
            <div>
              <SectionLabel>Recent activity</SectionLabel>
              <div className="mt-1.5 text-[12px] text-muted">Across all accounts</div>
            </div>
            <Link
              to="/accounts"
              className="flex items-center gap-1 text-[11.5px] text-muted transition-colors hover:text-ink"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="mt-2 divide-y divide-line">
            {recent.map((txn) => {
              const cat = txn.categoryId ? CATEGORY_BY_ID.get(txn.categoryId) : null
              const account = ACCOUNT_BY_ID.get(txn.accountId)
              return (
                <div key={txn.id} className="flex items-center gap-3 px-5 py-2.5">
                  <div className="w-8 shrink-0 text-[11px] text-faint">
                    {formatDate(txn.date).split(' ')[1]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px]">{txn.payee}</div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      {cat ? (
                        <CategoryChip color={cat.color}>{cat.name}</CategoryChip>
                      ) : (
                        <Pill tone="pos">Income</Pill>
                      )}
                    </div>
                  </div>
                  <div className="hidden shrink-0 text-[11px] text-faint sm:block">
                    {account?.name}
                  </div>
                  <Money
                    value={txn.amount}
                    cents={!Number.isInteger(txn.amount)}
                    signed
                    tone={txn.amount > 0 ? 'pos' : 'ink'}
                    className="w-[92px] text-right text-[12.5px] font-medium"
                  />
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </>
  )
}

function Stat({
  label,
  value,
  note,
  spark,
}: {
  label: string
  value: string
  note: React.ReactNode
  spark?: number[]
}) {
  return (
    <Card className="flex flex-col justify-between p-3.5">
      <SectionLabel>{label}</SectionLabel>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="tnum font-display text-[24px] leading-none tracking-tight sm:text-[26px]">
          {value}
        </span>
        {spark && <Sparkline data={spark} width={44} height={20} className="mb-0.5 shrink-0" />}
      </div>
      <div className="mt-2 text-[10.5px] text-muted">{note}</div>
    </Card>
  )
}
