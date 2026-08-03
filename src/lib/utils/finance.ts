import type { CurrencyCode, Movement } from '../domain/types'

export function startOfWeek(d = new Date()): Date {
  const x = new Date(d)
  const day = (x.getDay() + 6) % 7 // Monday = 0
  x.setDate(x.getDate() - day)
  x.setHours(0, 0, 0, 0)
  return x
}

export function startOfMonth(d = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

/** Convert an amount to ARS for consolidated views. */
export function toARS(amount: number, currency: CurrencyCode, usdRate: number): number {
  return currency === 'USD' ? amount * usdRate : amount
}

export interface Totals {
  income: number
  expense: number
  saving: number
  net: number
}

export function sumMovements(movements: Movement[], usdRate: number): Totals {
  let income = 0
  let expense = 0
  let saving = 0
  for (const m of movements) {
    const v = toARS(m.amount, m.currency, usdRate)
    if (m.type === 'income') income += v
    else if (m.type === 'saving') saving += v
    else if (m.type === 'expense') expense += v
  }
  return { income, expense, saving, net: income - expense - saving }
}

export function inRange(m: Movement, from: Date, to: Date): boolean {
  const t = new Date(m.date).getTime()
  return t >= from.getTime() && t < to.getTime()
}

export function filterRange(movements: Movement[], from: Date, to: Date): Movement[] {
  return movements.filter((m) => inRange(m, from, to))
}

export interface CategorySlice {
  categoryId: string
  amount: number
}

export function expensesByCategory(movements: Movement[], usdRate: number): CategorySlice[] {
  const map = new Map<string, number>()
  for (const m of movements) {
    if (m.type !== 'expense') continue
    const v = toARS(m.amount, m.currency, usdRate)
    map.set(m.categoryId, (map.get(m.categoryId) ?? 0) + v)
  }
  return [...map.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount }))
    .sort((a, b) => b.amount - a.amount)
}

/**
 * Build a monthly net-worth evolution series from a starting base plus the net
 * flow of each month. Returns the last `months` points including the current.
 */
export interface NetWorthPoint {
  label: string
  value: number
}

export function netWorthSeries(
  movements: Movement[],
  usdRate: number,
  baseNetWorth: number,
  months = 6,
): NetWorthPoint[] {
  const now = new Date()
  const points: NetWorthPoint[] = []
  // Compute net flow per month for the window.
  const flows: number[] = []
  for (let i = months - 1; i >= 0; i--) {
    const from = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
    const t = sumMovements(filterRange(movements, from, to), usdRate)
    flows.push(t.income - t.expense)
  }
  const totalFlow = flows.reduce((a, b) => a + b, 0)
  let running = baseNetWorth - totalFlow // back out to the window's start
  const fmt = new Intl.DateTimeFormat('es-AR', { month: 'short' })
  for (let i = 0; i < months; i++) {
    running += flows[i]
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    points.push({ label: fmt.format(d), value: Math.round(running) })
  }
  return points
}

/** Percent change guarded against divide-by-zero. */
export function pctChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return ((current - previous) / Math.abs(previous)) * 100
}
