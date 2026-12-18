import { clsx } from 'clsx'
import { ArrowUpRight } from 'lucide-react'
import { PageHeader } from '../components/AppShell'
import { AreaChart, CashflowBars, Legend, SpendingBars, Sparkline } from '../components/charts'
import { Card, Dot, Money, Pill, ProgressBar, SectionLabel } from '../components/ui'
import {
  AGE_OF_MONEY,
  CASHFLOW,
  NET_WORTH,
  NET_WORTH_SERIES,
  spendingByGroup,
} from '../lib/data'
import { money, percent } from '../lib/format'
import { useStore } from '../lib/store'

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function ReportsPage() {
  const { view } = useStore()

  const spent = Math.abs(view.totals.activity)
  const totalIncome = CASHFLOW.reduce((a, c) => a + c.income, 0)
  const totalExpense = CASHFLOW.reduce((a, c) => a + c.expense, 0)
  const avgSpend = totalExpense / CASHFLOW.length
  const savingsRate = 1 - totalExpense / totalIncome
  const spending = spendingByGroup(view)

  const topCategories = [...view.rows]
    .filter((r) => r.activity < 0)
    .sort((a, b) => a.activity - b.activity)
    .slice(0, 7)
  const topMax = Math.max(...topCategories.map((r) => Math.abs(r.activity)), 1)

  return (
    <>
      <PageHeader
        eyebrow="Six-month view"
        title="Reports"
        description="Trends without the spreadsheet. Every number is derived from the same envelopes you budget with."
      />

      {/* --------------------------------------------------------- stats */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat
          label="Net worth"
          value={money(NET_WORTH, { cents: false })}
          note={
            <span className="flex items-center gap-1 text-pos">
              <ArrowUpRight size={11} /> 2.4% this month
            </span>
          }
          spark={NET_WORTH_SERIES.slice(-10)}
        />
        <Stat
          label="Avg. monthly spend"
          value={money(avgSpend, { cents: false })}
          note={`${money(spent, { cents: false })} so far in December`}
        />
        <Stat
          label="Savings rate"
          value={percent(savingsRate)}
          note="Income kept over six months"
        />
        <Stat label="Age of money" value={`${AGE_OF_MONEY} days`} note="Money earned, on average, 34 days ago" />
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* ---------------------------------------------------- net worth */}
        <Card className="p-5 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <SectionLabel>Net worth</SectionLabel>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tnum font-display text-[28px] leading-none tracking-tight">
                  {money(NET_WORTH, { cents: false })}
                </span>
                <Pill tone="pos">
                  <ArrowUpRight size={11} /> $54.6k over 12 months
                </Pill>
              </div>
            </div>
            <div className="flex gap-5 text-right text-[11px] leading-relaxed text-muted">
              <div>
                <div className="text-faint">Assets</div>
                <div className="tnum text-ink">$450,294</div>
              </div>
              <div>
                <div className="text-faint">Liabilities</div>
                <div className="tnum text-ink">−$214,500</div>
              </div>
            </div>
          </div>
          <AreaChart data={NET_WORTH_SERIES} labels={MONTH_LABELS} height={220} />
        </Card>

        {/* ---------------------------------------------------- spending */}
        <Card className="p-5 lg:col-span-4">
          <div className="mb-4">
            <SectionLabel>Spending by group</SectionLabel>
            <div className="mt-1.5 text-[12px] text-muted">December so far</div>
          </div>
          <SpendingBars data={spending} total={spent} />
        </Card>

        {/* ---------------------------------------------------- cashflow */}
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <SectionLabel>Income vs. spending</SectionLabel>
              <div className="mt-1.5 text-[12px] text-muted">
                {money(totalIncome - totalExpense, { cents: false })} kept over six months
              </div>
            </div>
            <Legend
              items={[
                { label: 'Income', color: 'var(--pos)' },
                { label: 'Spending', color: 'var(--neg)' },
              ]}
            />
          </div>
          <CashflowBars data={CASHFLOW} height={248} />
        </Card>

        {/* ------------------------------------------------- top categories */}
        <Card className="p-5 lg:col-span-5">
          <div className="mb-4">
            <SectionLabel>Biggest envelopes</SectionLabel>
            <div className="mt-1.5 text-[12px] text-muted">Where December’s spending went</div>
          </div>
          <div className="space-y-3">
            {topCategories.map((row) => {
              const amount = Math.abs(row.activity)
              return (
                <div key={row.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-2">
                      <Dot color={row.color} size={6} />
                      <span className="truncate">{row.name}</span>
                    </span>
                    <Money
                      value={amount}
                      cents={false}
                      tone="ink"
                      className="text-[12.5px] font-medium"
                    />
                  </div>
                  <ProgressBar
                    value={amount / topMax}
                    height={4}
                    tone={row.id === 'dining' ? 'neg' : 'ink'}
                    className={clsx(row.id === 'dining' && 'opacity-90')}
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
    <Card className="flex flex-col justify-between p-4">
      <SectionLabel>{label}</SectionLabel>
      <div className="mt-2.5 flex items-end justify-between gap-2">
        <span className="tnum font-display text-[26px] leading-none tracking-tight sm:text-[30px]">
          {value}
        </span>
        {spark && <Sparkline data={spark} width={48} height={22} className="mb-0.5 shrink-0" />}
      </div>
      <div className="mt-2.5 text-[10.5px] leading-snug text-muted">{note}</div>
    </Card>
  )
}
