import { clsx } from 'clsx'
import { useId } from 'react'
import { compactMoney, money } from '../lib/format'

function smoothPath(points: Array<[number, number]>) {
  if (points.length < 2) return ''
  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const t = 0.16
    const c1x = p1[0] + (p2[0] - p0[0]) * t
    const c1y = p1[1] + (p2[1] - p0[1]) * t
    const c2x = p2[0] - (p3[0] - p1[0]) * t
    const c2y = p2[1] - (p3[1] - p1[1]) * t
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return d
}

/* ------------------------------------------------------------------ area */

export function AreaChart({
  data,
  labels,
  height = 190,
  className,
  showAxis = true,
}: {
  data: number[]
  labels?: string[]
  height?: number
  className?: string
  showAxis?: boolean
}) {
  const gid = useId().replace(/:/g, '')
  const w = 720
  const h = height
  const padT = 16
  const padB = labels ? 24 : 6
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const px = (i: number) => 2 + (i / (data.length - 1)) * (w - 4)
  const py = (v: number) => padT + (1 - (v - min) / span) * (h - padT - padB)

  const pts = data.map((v, i) => [px(i), py(v)] as [number, number])
  const line = smoothPath(pts)
  const area = `${line} L ${px(data.length - 1)} ${h - padB} L ${px(0)} ${h - padB} Z`
  const last = pts[pts.length - 1]

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={clsx('w-full', className)}
      role="img"
      aria-label="Trend chart"
    >
      <defs>
        <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ink)" stopOpacity="0.13" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={0}
          x2={w}
          y1={padT + f * (h - padT - padB)}
          y2={padT + f * (h - padT - padB)}
          stroke="var(--line)"
          strokeDasharray="2 5"
        />
      ))}

      <path d={area} fill={`url(#fill-${gid})`} />
      <path
        d={line}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx={last[0]} cy={last[1]} r={7} fill="var(--ink)" opacity={0.1} />
      <circle cx={last[0]} cy={last[1]} r={3.2} fill="var(--ink)" />

      {showAxis &&
        labels?.map((label, i) => (
          <text
            key={`${label}-${i}`}
            x={px(i)}
            y={h - 6}
            textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}
            fontSize={11}
            fill="var(--faint)"
            fontFamily="var(--font-sans)"
          >
            {label}
          </text>
        ))}
    </svg>
  )
}

/* -------------------------------------------------------------- sparkline */

export function Sparkline({
  data,
  width = 96,
  height = 28,
  tone = 'ink',
  className,
}: {
  data: number[]
  width?: number
  height?: number
  tone?: 'ink' | 'pos' | 'neg'
  className?: string
}) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const pts = data.map(
    (v, i) => [(i / (data.length - 1)) * width, 3 + (1 - (v - min) / span) * (height - 6)] as [number, number],
  )
  return (
    <svg width={width} height={height} className={className} aria-hidden>
      <path
        d={smoothPath(pts)}
        fill="none"
        stroke={tone === 'pos' ? 'var(--pos)' : tone === 'neg' ? 'var(--neg)' : 'var(--ink)'}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  )
}

/* ------------------------------------------------------------- cashflow */

export function CashflowBars({
  data,
  height = 176,
}: {
  data: Array<{ label: string; income: number; expense: number }>
  height?: number
}) {
  const w = 720
  const h = height
  const padT = 12
  const padB = 26
  const max = Math.max(...data.map((d) => Math.max(d.income, d.expense))) * 1.08
  const colW = w / data.length
  const barW = Math.min(18, colW * 0.22)
  const gap = 4
  const base = h - padB
  const scale = (v: number) => (v / max) * (base - padT)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Income versus spending">
      {[0, 0.5, 1].map((f) => (
        <line
          key={f}
          x1={0}
          x2={w}
          y1={padT + f * (base - padT)}
          y2={padT + f * (base - padT)}
          stroke="var(--line)"
          strokeDasharray="2 5"
        />
      ))}
      {data.map((d, i) => {
        const cx = colW * i + colW / 2
        const ih = scale(d.income)
        const eh = scale(d.expense)
        return (
          <g key={d.label}>
            <rect
              x={cx - barW - gap / 2}
              y={base - ih}
              width={barW}
              height={ih}
              rx={barW / 2}
              fill="var(--pos)"
              opacity={0.9}
            />
            <rect
              x={cx + gap / 2}
              y={base - eh}
              width={barW}
              height={eh}
              rx={barW / 2}
              fill="var(--neg)"
              opacity={0.72}
            />
            <text
              x={cx}
              y={h - 7}
              textAnchor="middle"
              fontSize={11}
              fill="var(--faint)"
              fontFamily="var(--font-sans)"
            >
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* --------------------------------------------------------- spending bars */

export function SpendingBars({
  data,
  total,
}: {
  data: Array<{ id: string; name: string; color: string; amount: number }>
  total: number
}) {
  const max = Math.max(...data.map((d) => d.amount), 1)
  return (
    <div className="space-y-3.5">
      {data.map((d) => (
        <div key={d.id} className="group">
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink-2">
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="truncate">{d.name}</span>
              <span className="tnum shrink-0 text-[10.5px] text-faint">
                {total > 0 ? `${Math.round((d.amount / total) * 100)}%` : '—'}
              </span>
            </span>
            <span className="tnum shrink-0 text-[12.5px] font-medium text-ink">
              {money(d.amount, { cents: false })}
            </span>
          </div>
          <div className="h-[5px] w-full overflow-hidden rounded-full bg-canvas-2">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: `${(d.amount / max) * 100}%`,
                backgroundColor: d.color,
                opacity: 0.85,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------- mini legend */

export function Legend({ items }: { items: Array<{ label: string; color: string }> }) {
  return (
    <div className="flex items-center gap-4">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="size-2 rounded-full" style={{ backgroundColor: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  )
}

export function AxisNote({ value }: { value: number }) {
  return <span className="tnum text-[11px] text-faint">{compactMoney(value)}</span>
}
