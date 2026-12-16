import { useMemo } from 'react'
import { useStore } from './useStore'
import {
  expensesByCategory,
  filterRange,
  netWorthSeries,
  startOfMonth,
  startOfWeek,
  sumMovements,
  toARS,
  addDays,
} from '../utils/finance'
import { weeklyInsights, monthlyInsights } from '../ai/insights'

/** Central place for all dashboard-level derived numbers. */
export function useDashboard() {
  const movements = useStore((s) => s.movements)
  const goals = useStore((s) => s.goals)
  const settings = useStore((s) => s.settings)
  const baseNetWorth = useStore((s) => s.baseNetWorth)
  const usdSavings = useStore((s) => s.usdSavings)

  return useMemo(() => {
    const rate = settings.usdRate
    const now = new Date()

    const monthFrom = startOfMonth(now)
    const monthTo = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    const weekFrom = startOfWeek(now)

    const monthMoves = filterRange(movements, monthFrom, monthTo)
    const monthTotals = sumMovements(monthMoves, rate)

    // Category distribution uses a rolling 30-day window so it always reflects
    // recent behavior (a calendar-month view is empty in the first days of a month).
    const rolling30 = filterRange(movements, addDays(now, -30), addDays(now, 1))

    const savingThisMonth = monthTotals.saving + Math.max(0, monthTotals.income - monthTotals.expense - monthTotals.saving)

    const goalsValue = goals.reduce((a, g) => a + toARS(g.currentAmount, g.currency, rate), 0)
    const usdValue = usdSavings * rate

    // Net worth: base + this window's accumulated savings & goals.
    const netWorth = baseNetWorth + goalsValue

    const available = baseNetWorth - goalsValue > 0 ? baseNetWorth - goalsValue : baseNetWorth * 0.35

    const activeGoal = goals.find((g) => !g.archived) ?? null

    const series = netWorthSeries(movements, rate, netWorth, 6)
    const byCategory = expensesByCategory(rolling30, rate)

    const weekly = weeklyInsights(movements, rate, now)
    const monthly = monthlyInsights(movements, rate, now)

    // Weekly spend bars (last 6 weeks).
    const weekBars = Array.from({ length: 6 }).map((_, i) => {
      const from = addDays(weekFrom, -(5 - i) * 7)
      const to = addDays(from, 7)
      const t = sumMovements(filterRange(movements, from, to), rate)
      const d = new Date(from)
      return { label: `${d.getDate()}/${d.getMonth() + 1}`, value: Math.round(t.expense) }
    })

    return {
      netWorth,
      available,
      usdSavings,
      usdValue,
      savingThisMonth,
      activeGoal,
      series,
      byCategory,
      weekly,
      monthly,
      monthTotals,
      weekBars,
      rate,
    }
  }, [movements, goals, settings.usdRate, baseNetWorth, usdSavings])
}
