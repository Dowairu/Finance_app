import { clsx } from 'clsx'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/AppShell'
import { Sparkline } from '../components/charts'
import {
  Card,
  CategoryChip,
  CheckPill,
  Money,
  Pill,
  SectionLabel,
  Segmented,
  Select,
  TextInput,
} from '../components/ui'
import { ACCOUNTS, ACCOUNT_BY_ID, CATEGORY_BY_ID, NET_WORTH } from '../lib/data'
import { formatDate, money } from '../lib/format'
import { useStore } from '../lib/store'
import type { AccountType } from '../lib/types'

const TYPE_LABEL: Record<AccountType, string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit: 'Credit',
  investment: 'Investment',
  loan: 'Loan',
  tracking: 'Tracking',
}

const ASSET_TYPES: AccountType[] = ['checking', 'savings', 'investment', 'tracking']

/** Deterministic little shape so each account card has its own quiet trend line. */
function shapeFor(accountId: string, end: number) {
  let seed = 0
  for (const ch of accountId) seed = (seed * 31 + ch.charCodeAt(0)) % 997
  const points: number[] = []
  for (let i = 0; i < 10; i++) {
    const wave = Math.sin((seed % 17) + i * 0.8) * 0.35 + Math.sin(i * 0.45 + (seed % 5)) * 0.2
    points.push(end * (0.82 + (i / 9) * 0.18 + wave * 0.035))
  }
  points[points.length - 1] = end
  return points
}

export function AccountsPage() {
  const { txns } = useStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | 'uncleared'>('all')
  const [accountId, setAccountId] = useState('all')

  const assets = ACCOUNTS.filter((a) => ASSET_TYPES.includes(a.type) && a.includeInNetWorth).reduce(
    (acc, a) => acc + a.balance,
    0,
  )
  const liabilities = ACCOUNTS.filter((a) => !ASSET_TYPES.includes(a.type)).reduce(
    (acc, a) => acc + a.balance,
    0,
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return txns.filter((t) => {
      if (status === 'uncleared' && t.cleared) return false
      if (accountId !== 'all' && t.accountId !== accountId) return false
      if (q && !t.payee.toLowerCase().includes(q)) return false
      return true
    })
  }, [txns, query, status, accountId])

  return (
    <>
      <PageHeader
        eyebrow="Across every account"
        title="Accounts"
        description={`Net worth ${money(NET_WORTH, { cents: false })} — ${money(assets, {
          cents: false,
        })} in assets, ${money(Math.abs(liabilities), { cents: false })} owed.`}
      />

      {/* -------------------------------------------------- account cards */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {ACCOUNTS.map((account) => (
          <Card key={account.id} className="flex flex-col p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-[9px] text-[11px] font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${account.color} 16%, transparent)`,
                    color: account.color,
                  }}
                >
                  {account.institution.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-medium leading-tight">
                    {account.name}
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-muted">
                    {account.institution} ···· {account.last4}
                  </div>
                </div>
              </div>
              <Pill className="shrink-0">{TYPE_LABEL[account.type]}</Pill>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3">
              <div>
                <div
                  className={clsx(
                    'tnum font-display text-[28px] leading-none tracking-tight',
                    account.balance < 0 && 'text-ink',
                  )}
                >
                  {money(account.balance)}
                </div>
                <div className="mt-1.5 text-[10.5px] text-muted">
                  {account.type === 'credit'
                    ? 'Current balance owed'
                    : account.type === 'loan'
                      ? 'Remaining principal'
                      : account.type === 'tracking'
                        ? 'Estimated value'
                        : 'Available balance'}
                </div>
              </div>
              <Sparkline
                data={shapeFor(account.id, account.type === 'credit' ? -account.balance : account.balance)}
                width={64}
                height={24}
                tone={account.balance < 0 ? 'neg' : 'ink'}
                className="mb-1 shrink-0 opacity-70"
              />
            </div>
          </Card>
        ))}
      </div>

      {/* --------------------------------------------------- transactions */}
      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <SectionLabel>Transactions</SectionLabel>
            <div className="mt-1 text-[12px] text-muted">
              {filtered.length} of {txns.length} shown
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search payees"
                className="h-8 w-[170px] rounded-full pl-8 text-[12px]"
              />
            </div>
            <Segmented
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: 'All' },
                { value: 'uncleared', label: 'Uncleared' },
              ]}
            />
            <Select
              value={accountId}
              onChange={setAccountId}
              className="w-[150px]"
              options={[
                { value: 'all', label: 'All accounts' },
                ...ACCOUNTS.map((a) => ({ value: a.id, label: a.name })),
              ]}
            />
          </div>
        </div>

        <div className="hidden grid-cols-[84px_minmax(0,1fr)_168px_150px_112px] items-center gap-3 border-b border-line bg-surface-2/70 px-4 py-2.5 md:grid">
          <div className="label-xs">Date</div>
          <div className="label-xs">Payee</div>
          <div className="label-xs">Category</div>
          <div className="label-xs">Account</div>
          <div className="label-xs text-right">Amount</div>
        </div>

        <div className="divide-y divide-line/70">
          {filtered.map((txn) => {
            const cat = txn.categoryId ? CATEGORY_BY_ID.get(txn.categoryId) : null
            const account = ACCOUNT_BY_ID.get(txn.accountId)
            return (
              <div
                key={txn.id}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2/70 md:grid md:grid-cols-[84px_minmax(0,1fr)_168px_150px_112px] md:gap-3 md:py-2.5"
              >
                <div className="hidden w-[78px] shrink-0 items-center gap-2 text-[12px] text-muted md:flex">
                  <CheckPill checked={txn.cleared} />
                  <span className="tnum">{formatDate(txn.date)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px]">{txn.payee}</div>
                  <div className="mt-1 flex items-center gap-2 md:hidden">
                    <span className="tnum text-[10.5px] text-faint">{formatDate(txn.date)}</span>
                    {cat ? (
                      <CategoryChip color={cat.color}>{cat.name}</CategoryChip>
                    ) : (
                      <Pill tone="pos">Income</Pill>
                    )}
                  </div>
                </div>
                <div className="hidden md:block">
                  {cat ? (
                    <CategoryChip color={cat.color}>{cat.name}</CategoryChip>
                  ) : (
                    <Pill tone="pos">Income</Pill>
                  )}
                </div>
                <div className="hidden truncate text-[12px] text-muted md:block">
                  {account?.name}
                </div>
                <div className="flex shrink-0 items-center justify-end gap-2">
                  <Money
                    value={txn.amount}
                    cents={!Number.isInteger(txn.amount)}
                    signed
                    tone={txn.amount > 0 ? 'pos' : 'ink'}
                    className="text-[13px] font-medium md:w-[86px] md:text-right"
                  />
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="px-4 py-12 text-center text-[12.5px] text-muted">
              No transactions match those filters.
            </div>
          )}
        </div>
      </Card>
    </>
  )
}
