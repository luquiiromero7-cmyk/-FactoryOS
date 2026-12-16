import type { CurrencyCode } from '../domain/types'

const ARS = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

const USD = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatMoney(amount: number, currency: CurrencyCode = 'ARS'): string {
  return (currency === 'USD' ? USD : ARS).format(Math.round(amount))
}

/** Compact money for tight spaces: $1,2M / $340k. */
export function formatCompact(amount: number, currency: CurrencyCode = 'ARS'): string {
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  const symbol = currency === 'USD' ? 'US$' : '$'
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1).replace('.', ',')}M`
  if (abs >= 1_000) return `${sign}${symbol}${Math.round(abs / 1_000)}k`
  return `${sign}${symbol}${Math.round(abs)}`
}

export function formatPercent(value: number, digits = 0): string {
  return `${value >= 0 ? '' : ''}${value.toFixed(digits)}%`
}

const dateFmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })
const dateLong = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso))
}

export function formatDateLong(iso: string): string {
  return dateLong.format(new Date(iso))
}

/** "hoy", "ayer", or a short date. */
export function formatRelativeDay(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diffDays = Math.round((startOf(now) - startOf(d)) / 86_400_000)
  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Ayer'
  if (diffDays > 1 && diffDays < 7) return `Hace ${diffDays} días`
  return dateFmt.format(d)
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}
