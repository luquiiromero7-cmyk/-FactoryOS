import { useMemo } from 'react'
import { Sparkles, ArrowRight, TrendingDown, CircleHelp, ThumbsUp } from 'lucide-react'
import { Card, SectionTitle, Badge, IconBubble } from '@/components/ui'
import { QualityPicker } from '@/components/QualityPicker'
import { useStore } from '@/lib/store/useStore'
import { useDashboard } from '@/lib/store/derived'
import { getCategory } from '@/lib/domain/categories'
import { reducibilityOf } from '@/lib/ai/insights'
import { expensesByCategory, filterRange, addDays, toARS } from '@/lib/utils/finance'
import { formatMoney, formatCompact, formatDate } from '@/lib/utils/format'
import type { ReducibilityLevel, Movement } from '@/lib/domain/types'

const SEMAFORO: { level: ReducibilityLevel; label: string; hint: string; dot: string; tone: 'positive' | 'caution' | 'attention' }[] = [
  { level: 'hard', label: 'Difícil de reducir', hint: 'Gastos esenciales. Están bien donde están.', dot: 'bg-positive', tone: 'positive' },
  { level: 'review', label: 'Para revisar', hint: 'Hay algo de margen si querés.', dot: 'bg-caution', tone: 'caution' },
  { level: 'opportunity', label: 'Gran oportunidad', hint: 'Acá es donde más rápido crece tu ahorro.', dot: 'bg-attention', tone: 'attention' },
]

export default function Assistant() {
  const movements = useStore((s) => s.movements)
  const rate = useStore((s) => s.settings.usdRate)
  const setQuality = useStore((s) => s.setQuality)
  const d = useDashboard()

  // Rolling 30-day window keeps the traffic light meaningful year-round.
  const recentMoves = useMemo(() => {
    const now = new Date()
    return filterRange(movements, addDays(now, -30), addDays(now, 1))
  }, [movements])

  const byCat = useMemo(() => expensesByCategory(recentMoves, rate), [recentMoves, rate])

  const buckets = useMemo(() => {
    const map: Record<ReducibilityLevel, { categoryId: string; amount: number }[]> = { hard: [], review: [], opportunity: [] }
    for (const slice of byCat) map[reducibilityOf(slice.categoryId)].push(slice)
    return map
  }, [byCat])

  // Quality of spend: aggregate + purchases worth reflecting on.
  const quality = useMemo(() => computeQuality(movements, rate), [movements, rate])
  const toReview = useMemo(
    () =>
      movements
        .filter((m) => m.type === 'expense' && !m.quality && toARS(m.amount, m.currency, rate) >= 15000)
        .slice(0, 4),
    [movements, rate],
  )

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent-soft">
            <Sparkles className="h-4 w-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-100">Asistente financiero</h1>
        </div>
        <p className="mt-1 text-sm text-ink-400">Un análisis claro cada semana, siempre con una acción concreta.</p>
      </div>

      {/* Weekly analysis hero */}
      <Card className="relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <Badge tone="accent"><Sparkles className="h-3 w-3" /> Análisis de la semana</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink-100">{d.weekly.headline}</h2>
          <div className="mt-4 space-y-3">
            {d.weekly.insights.map((ins) => (
              <div key={ins.id} className="flex items-start gap-3">
                <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                  ins.tone === 'suggestion' ? 'bg-accent/15 text-accent-soft' : ins.tone === 'positive' ? 'bg-positive/15 text-positive' : 'bg-caution/15 text-caution'
                }`}>
                  {ins.tone === 'suggestion' ? <ArrowRight className="h-3.5 w-3.5" /> : ins.tone === 'positive' ? <ThumbsUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <p className="text-sm text-ink-200">{ins.text}</p>
                  {ins.action && (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent-soft">
                      {ins.action} <ArrowRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Semáforo financiero */}
      <div>
        <SectionTitle action={<Badge>Últimos 30 días</Badge>}>Semáforo financiero</SectionTitle>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SEMAFORO.map((s, i) => {
            const items = buckets[s.level]
            const total = items.reduce((a, b) => a + b.amount, 0)
            return (
              <Card key={s.level} delay={i * 0.05}>
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
                  <h3 className="text-sm font-semibold text-ink-100">{s.label}</h3>
                </div>
                <p className="mt-1 text-xs text-ink-500">{s.hint}</p>
                <p className="mt-3 text-xl font-semibold text-ink-100">{formatCompact(total)}</p>
                <div className="mt-3 space-y-1.5">
                  {items.slice(0, 4).map((it) => (
                    <div key={it.categoryId} className="flex items-center justify-between text-xs">
                      <span className="text-ink-400">{getCategory(it.categoryId).name}</span>
                      <span className="tabular-nums text-ink-300">{formatCompact(it.amount)}</span>
                    </div>
                  ))}
                  {items.length === 0 && <p className="text-xs text-ink-600">Sin gastos acá este mes.</p>}
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Calidad del gasto */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <SectionTitle>Calidad del gasto</SectionTitle>
          <div className="flex items-center gap-4">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90">
                <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
                <circle
                  cx="48" cy="48" r="40" fill="none"
                  stroke={quality.score >= 66 ? '#5ecb9e' : quality.score >= 40 ? '#e8c26a' : '#e88f8f'}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 40}
                  strokeDashoffset={2 * Math.PI * 40 * (1 - quality.score / 100)}
                />
              </svg>
              <span className="absolute text-lg font-semibold text-ink-100">{quality.score}</span>
            </div>
            <div className="text-sm">
              <p className="text-ink-200">{quality.label}</p>
              <p className="mt-1 text-xs text-ink-500">
                {quality.rated} gastos evaluados · {quality.good} que disfrutaste
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-ink-400">
            No solo cuánto gastás, sino qué tan bien se siente. Con el tiempo detecto qué compras realmente valen la pena para vos.
          </p>
        </Card>

        {/* Reflect on purchases */}
        <Card className="lg:col-span-2">
          <SectionTitle action={<CircleHelp className="h-4 w-4 text-ink-500" />}>¿Estas compras valieron la pena?</SectionTitle>
          {toReview.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">Estás al día. Nada pendiente por evaluar. 🙌</p>
          ) : (
            <div className="space-y-2">
              {toReview.map((m) => (
                <div key={m.id} className="flex items-center gap-3 rounded-xl bg-white/[0.02] p-3">
                  <IconBubble name={getCategory(m.categoryId).icon} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-100">{m.name}</p>
                    <p className="text-xs text-ink-500">{formatDate(m.date)} · {formatMoney(m.amount, m.currency)}</p>
                  </div>
                  <QualityPicker value={m.quality} onChange={(q) => setQuality(m.id, q)} size="sm" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function computeQuality(movements: Movement[], _rate: number) {
  const rated = movements.filter((m) => m.quality)
  const good = rated.filter((m) => m.quality === 'good').length
  const meh = rated.filter((m) => m.quality === 'meh').length
  const regret = rated.filter((m) => m.quality === 'regret').length
  const total = rated.length
  // Weighted score: good = 100, meh = 55, regret = 10.
  const score = total === 0 ? 70 : Math.round((good * 100 + meh * 55 + regret * 10) / total)
  const label =
    total === 0
      ? 'Empezá a evaluar tus compras'
      : score >= 66
        ? 'Gastás muy alineado con lo que disfrutás'
        : score >= 40
          ? 'Buen equilibrio, con margen para afinar'
          : 'Hay compras que quizá no te suman tanto'
  return { score, label, rated: total, good, meh, regret }
}
