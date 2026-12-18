const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function money(value: number, opts: { cents?: boolean; signed?: boolean } = {}) {
  const { cents = true, signed = false } = opts
  const abs = Math.abs(value)
  const formatted = cents ? usd.format(abs) : usdWhole.format(abs)
  if (value < 0) return `−${formatted}`
  if (signed && value > 0) return `+${formatted}`
  return formatted
}

/** Drops cents when the value is a whole dollar amount — keeps tables calm. */
export function smartMoney(value: number) {
  return Number.isInteger(value) ? money(value, { cents: false }) : money(value)
}

export function compactMoney(value: number) {
  const abs = Math.abs(value)
  const sign = value < 0 ? '−' : ''
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}m`
  if (abs >= 10_000) return `${sign}$${Math.round(abs / 1000)}k`
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}k`
  return `${sign}$${Math.round(abs)}`
}

export function percent(value: number, digits = 0) {
  return `${(value * 100).toFixed(digits)}%`
}

export function formatDate(iso: string, opts: { weekday?: boolean } = {}) {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(opts.weekday ? { weekday: 'short' } : {}),
  })
}

export function formatLongDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n))
}
