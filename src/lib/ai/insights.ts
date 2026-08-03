import type { Movement, ReducibilityLevel } from '../domain/types'
import { getCategory } from '../domain/categories'
import {
  expensesByCategory,
  filterRange,
  pctChange,
  startOfWeek,
  startOfMonth,
  sumMovements,
  addDays,
} from '../utils/finance'
import { formatCompact } from '../utils/format'
import { encouragement, sentimentFromSavings, type Sentiment } from './messaging'

export type InsightTone = 'positive' | 'neutral' | 'suggestion'

export interface Insight {
  id: string
  tone: InsightTone
  text: string
  /** A concrete, actionable proposal — the assistant never only reports. */
  action?: string
}

export interface PeriodSummary {
  headline: string
  sentiment: Sentiment
  income: number
  expense: number
  saving: number
  savingsRate: number
  insights: Insight[]
}

/** The financial traffic light for a category. */
export function reducibilityOf(categoryId: string): ReducibilityLevel {
  return getCategory(categoryId).reducibility
}

/**
 * Weekly assistant analysis. Compares this week to the previous one, always
 * closes on an encouraging note, and — crucially — proposes one concrete action
 * rather than only informing.
 */
export function weeklyInsights(movements: Movement[], usdRate: number, now = new Date()): PeriodSummary {
  const thisFrom = startOfWeek(now)
  const thisTo = addDays(thisFrom, 7)
  const prevFrom = addDays(thisFrom, -7)

  const cur = filterRange(movements, thisFrom, thisTo)
  const prev = filterRange(movements, prevFrom, thisFrom)

  const curT = sumMovements(cur, usdRate)
  const savingsRate = curT.income > 0 ? curT.saving / curT.income : curT.saving > 0 ? 0.2 : 0
  const sentiment = sentimentFromSavings(savingsRate)

  const insights: Insight[] = []

  // Category-level movement, positively framed.
  const curByCat = expensesByCategory(cur, usdRate)
  const prevByCat = new Map(expensesByCategory(prev, usdRate).map((s) => [s.categoryId, s.amount]))

  let biggestRiseCat: { id: string; delta: number } | null = null
  for (const slice of curByCat) {
    const before = prevByCat.get(slice.categoryId) ?? 0
    const delta = slice.amount - before
    if (before > 0) {
      const change = pctChange(slice.amount, before)
      if (change > 12 && (!biggestRiseCat || delta > biggestRiseCat.delta)) {
        biggestRiseCat = { id: slice.categoryId, delta }
      }
    }
  }

  // Stable category note (something that stayed flat is reassuring).
  const stable = curByCat.find((s) => {
    const before = prevByCat.get(s.categoryId) ?? 0
    return before > 0 && Math.abs(pctChange(s.amount, before)) <= 8
  })
  if (stable) {
    insights.push({
      id: 'stable',
      tone: 'positive',
      text: `${getCategory(stable.categoryId).name} se mantiene estable.`,
    })
  }

  if (biggestRiseCat) {
    const cat = getCategory(biggestRiseCat.id)
    const change = pctChange(
      curByCat.find((s) => s.categoryId === biggestRiseCat!.id)!.amount,
      prevByCat.get(biggestRiseCat.id) ?? 0,
    )
    insights.push({
      id: 'rise',
      tone: 'neutral',
      text: `El mayor aumento estuvo en ${cat.name} (${Math.round(change)}% vs. la semana pasada).`,
    })

    // The concrete action — always pointed at the highest-opportunity bucket.
    const opportunity = curByCat.find((s) => reducibilityOf(s.categoryId) === 'opportunity')
    const target = opportunity ?? { categoryId: biggestRiseCat.id, amount: 0 }
    insights.push({
      id: 'action',
      tone: 'suggestion',
      text: `Si querés ahorrar un poco más esta semana, el mejor lugar para ajustar es ${getCategory(target.categoryId).name}.`,
      action: `Revisar ${getCategory(target.categoryId).name}`,
    })
  } else {
    insights.push({
      id: 'flat',
      tone: 'positive',
      text: 'Tus gastos se mantuvieron parejos respecto a la semana pasada.',
    })
  }

  // Always end on encouragement.
  const seed = curT.expense | 0
  const headline = encouragement(sentiment, seed)

  return {
    headline,
    sentiment,
    income: curT.income,
    expense: curT.expense,
    saving: curT.saving,
    savingsRate,
    insights,
  }
}

/** Monthly summary — same positive contract, month granularity. */
export function monthlyInsights(movements: Movement[], usdRate: number, now = new Date()): PeriodSummary {
  const from = startOfMonth(now)
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const prevFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const cur = filterRange(movements, from, to)
  const prev = filterRange(movements, prevFrom, from)
  const curT = sumMovements(cur, usdRate)
  const prevT = sumMovements(prev, usdRate)

  const savingsRate = curT.income > 0 ? curT.saving / curT.income : curT.saving > 0 ? 0.2 : 0
  const sentiment = sentimentFromSavings(savingsRate)

  const insights: Insight[] = []
  const expenseChange = pctChange(curT.expense, prevT.expense)

  if (curT.expense <= prevT.expense) {
    insights.push({
      id: 'm-control',
      tone: 'positive',
      text: 'Este mes lograste controlar muy bien tus gastos.',
    })
  } else {
    insights.push({
      id: 'm-up',
      tone: 'neutral',
      text: `Este mes los gastos subieron ${Math.round(expenseChange)}%, y el objetivo sigue completamente alcanzable.`,
    })
  }

  const byCat = expensesByCategory(cur, usdRate)
  const opp = byCat.find((s) => reducibilityOf(s.categoryId) === 'opportunity')
  if (opp) {
    insights.push({
      id: 'm-action',
      tone: 'suggestion',
      text: `Tenés ${formatCompact(opp.amount)} en ${getCategory(opp.categoryId).name}. Ajustando un poco ahí, tu ahorro del mes crece rápido.`,
      action: `Optimizar ${getCategory(opp.categoryId).name}`,
    })
  }

  return {
    headline: encouragement(sentiment, curT.expense | 0),
    sentiment,
    income: curT.income,
    expense: curT.expense,
    saving: curT.saving,
    savingsRate,
    insights,
  }
}
