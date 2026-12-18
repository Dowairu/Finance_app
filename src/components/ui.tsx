import { clsx } from 'clsx'
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { money } from '../lib/format'

/* ------------------------------------------------------------------ layout */

export function Card({
  className,
  children,
  ...rest
}: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('card', className)} {...rest}>
      {children}
    </div>
  )
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('label-xs', className)}>{children}</div>
}

/* ----------------------------------------------------------------- buttons */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex select-none items-center justify-center gap-1.5 rounded-full font-medium',
        'transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.985]',
        'disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' ? 'h-8 px-3 text-[12.5px]' : 'h-9 px-4 text-[13px]',
        variant === 'primary' &&
          'bg-ink text-canvas shadow-[0_1px_2px_rgba(0,0,0,0.15)] hover:bg-ink/90',
        variant === 'secondary' &&
          'border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2',
        variant === 'ghost' && 'text-ink-2 hover:bg-canvas-2 hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex size-9 items-center justify-center rounded-full text-muted',
        'transition-colors hover:bg-canvas-2 hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ----------------------------------------------------------------- heroes */

/**
 * Surface for the Ready to assign card. The card itself carries the state:
 * green with money to assign, brick red when over-assigned, ink at zero.
 */
export function heroSurface(ready: number): CSSProperties {
  if (ready < -0.005) return { background: 'var(--neg)', color: '#fdf5ef' }
  if (ready > 0.005) return { background: 'var(--hero)', color: 'var(--hero-fg)' }
  return { background: 'var(--ink)', color: 'var(--canvas)' }
}

export function HeroButton({
  variant = 'solid',
  size = 'md',
  className,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  variant?: 'solid' | 'ghost'
  size?: 'sm' | 'md'
  className?: string
}) {
  return (
    <button
      className={clsx(
        'inline-flex select-none items-center justify-center gap-1.5 rounded-full font-medium',
        'transition-[background-color,transform,opacity] duration-150 active:scale-[0.985]',
        'disabled:pointer-events-none disabled:opacity-40',
        variant === 'solid'
          ? 'bg-[#f7f3e7] text-[#1c2b22] shadow-[0_1px_2px_rgba(0,0,0,0.18)] hover:bg-white'
          : 'border border-white/30 text-current hover:bg-white/10',
        size === 'sm' ? 'h-8 px-3 text-[12.5px]' : 'h-9 px-4 text-[13px]',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function FilterChip({
  active,
  count,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean; count?: number }) {
  return (
    <button
      aria-pressed={active}
      className={clsx(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors',
        active
          ? 'border-ink bg-surface text-ink shadow-[0_1px_2px_rgba(26,24,20,0.06)]'
          : 'border-transparent bg-canvas-2 text-muted hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
      {count !== undefined && (
        <span className={clsx('tnum text-[10.5px]', active ? 'text-muted' : 'text-faint')}>
          {count}
        </span>
      )}
    </button>
  )
}

/* ------------------------------------------------------------------- pills */

export function Pill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: 'neutral' | 'pos' | 'neg' | 'warn' | 'ink'
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[11.5px] font-medium leading-none',
        tone === 'neutral' && 'bg-canvas-2 text-ink-2',
        tone === 'pos' && 'bg-pos-soft text-pos',
        tone === 'neg' && 'bg-neg-soft text-neg',
        tone === 'warn' && 'bg-warn-soft text-warn',
        tone === 'ink' && 'bg-ink text-canvas',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Dot({ color, size = 7 }: { color: string; size?: number }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: color }}
    />
  )
}

export function CategoryChip({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full px-2 py-[3px] text-[11.5px] font-medium"
      style={{ color, backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)` }}
    >
      <Dot color={color} size={5} />
      <span className="truncate">{children}</span>
    </span>
  )
}

/* ------------------------------------------------------------------- money */

export function Money({
  value,
  cents = true,
  signed = false,
  tone = 'auto',
  className,
}: {
  value: number
  cents?: boolean
  signed?: boolean
  tone?: 'auto' | 'ink' | 'muted' | 'pos' | 'neg'
  className?: string
}) {
  const resolved =
    tone === 'auto' ? (value < -0.005 ? 'neg' : Math.abs(value) < 0.005 ? 'muted' : 'ink') : tone
  return (
    <span
      className={clsx(
        'tnum whitespace-nowrap',
        resolved === 'neg' && 'text-neg',
        resolved === 'muted' && 'text-muted',
        resolved === 'pos' && 'text-pos',
        className,
      )}
    >
      {money(value, { cents, signed })}
    </span>
  )
}

/* ---------------------------------------------------------------- progress */

export function ProgressBar({
  value,
  tone = 'ink',
  className,
  height = 4,
}: {
  value: number
  tone?: 'ink' | 'pos' | 'neg' | 'warn' | 'muted'
  className?: string
  height?: number
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  return (
    <div
      className={clsx('w-full overflow-hidden rounded-full bg-canvas-2', className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={clsx(
          'h-full rounded-full transition-[width] duration-500 ease-out',
          tone === 'ink' && 'bg-ink',
          tone === 'pos' && 'bg-pos',
          tone === 'neg' && 'bg-neg',
          tone === 'warn' && 'bg-warn',
          tone === 'muted' && 'bg-line-strong',
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export function Ring({
  value,
  size = 64,
  stroke = 5,
  tone = 'ink',
  children,
}: {
  value: number
  size?: number
  stroke?: number
  tone?: 'ink' | 'pos' | 'warn'
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(1, value))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--canvas-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone === 'pos' ? 'var(--pos)' : tone === 'warn' ? 'var(--warn)' : 'var(--ink)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.2,0.8,0.2,1)' }}
        />
      </svg>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ inputs */

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[12px] font-medium text-ink-2">{label}</span>
        {hint && <span className="text-[11px] text-faint">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        'h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-[13.5px] text-ink',
        'placeholder:text-faint focus:border-line-strong focus:outline-none',
        'focus:ring-2 focus:ring-ink/10',
        className,
      )}
      {...rest}
    />
  )
}

export function Select({
  value,
  onChange,
  options,
  className,
}: {
  value: string
  onChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  className?: string
}) {
  return (
    <div className={clsx('relative', className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={clsx(
          'h-10 w-full appearance-none rounded-[10px] border border-line bg-surface pl-3 pr-9',
          'text-[13.5px] text-ink focus:border-line-strong focus:outline-none focus:ring-2 focus:ring-ink/10',
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
      />
    </div>
  )
}

/* -------------------------------------------------------------- segmented */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div className={clsx('inline-flex rounded-full border border-line bg-surface p-0.5', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'rounded-full px-3 py-1 text-[12px] font-medium transition-colors',
            value === o.value ? 'bg-ink text-canvas' : 'text-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ modal */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  width = 'max-w-md',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  width?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-ink/25 backdrop-blur-[2px] dark:bg-black/60"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={clsx(
          'animate-pop relative w-full rounded-t-2xl border border-line bg-surface p-5 shadow-[var(--shadow-pop)] sm:rounded-2xl',
          width,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[26px] leading-none tracking-tight">{title}</h2>
            {description && <p className="mt-1.5 text-[12.5px] text-muted">{description}</p>}
          </div>
          <IconButton label="Close" onClick={onClose} className="-mr-1 -mt-1">
            <X size={17} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- inline edit */

export function InlineAmount({
  value,
  onCommit,
  className,
  ariaLabel,
}: {
  value: number
  onCommit: (value: number) => void
  className?: string
  ariaLabel: string
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function start() {
    setDraft(value === 0 ? '' : String(value))
    setEditing(true)
    requestAnimationFrame(() => inputRef.current?.select())
  }

  function commit() {
    const parsed = Number.parseFloat(draft.replace(/[^0-9.-]/g, ''))
    if (!Number.isNaN(parsed) && parsed !== value) onCommit(parsed)
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
          if (e.key === 'Escape') setEditing(false)
        }}
        inputMode="decimal"
        aria-label={ariaLabel}
        className={clsx(
          'tnum h-8 w-full rounded-md border border-ink/25 bg-surface px-2 text-right text-[13px]',
          'outline-none ring-2 ring-ink/10',
          className,
        )}
      />
    )
  }

  return (
    <button
      onClick={start}
      aria-label={ariaLabel}
      className={clsx(
        'tnum group/amt -mx-1.5 flex h-8 w-[calc(100%+12px)] items-center justify-end rounded-md px-1.5',
        'transition-colors hover:bg-canvas-2',
        className,
      )}
    >
      <span className={clsx('border-b border-transparent', 'group-hover/amt:border-line-strong')}>
        {money(value, { cents: !Number.isInteger(value) })}
      </span>
    </button>
  )
}

/* ------------------------------------------------------------------ misc */

export function CheckPill({ checked }: { checked: boolean }) {
  return (
    <span
      className={clsx(
        'inline-flex size-4 items-center justify-center rounded-full border',
        checked ? 'border-pos/30 bg-pos-soft text-pos' : 'border-line text-transparent',
      )}
    >
      <Check size={10} strokeWidth={3} />
    </span>
  )
}
