import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  Cell,
  LineChart,
  Line,
  YAxis,
} from 'recharts'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, SectionTitle, Badge } from '@/components/ui'
import { CategoryDonut } from '@/components/charts'
import { useStore } from '@/lib/store/useStore'
import { useDashboard } from '@/lib/store/derived'
import { getCategory, categoryColor } from '@/lib/domain/categories'
import {
  expensesByCategory,
  filterRange,
  startOfMonth,
  startOfWeek,
  sumMovements,
  toARS,
  addDays,
  pctChange,
} from '@/lib/utils/finance'
import { formatMoney, formatCompact } from '@/lib/utils/format'

type Range = 'week' | 'month' | 'year'

export default function Reports() {
  const movements = useStore((s) => s.movements)
  const rate = useStore((s) => s.settings.usdRate)
  const d = useDashboard()
  const [range, setRange] = useState<Range>('month')

  const now = new Date()
  let from: Date
  let to: Date
  let prevFrom: Date
  if (range === 'week') {
    from = startOfWeek(now)
    to = addDays(from, 7)
    prevFrom = addDays(from, -7)
  } else if (range === 'year') {
    from = new Date(now.getFullYear(), 0, 1)
    to = new Date(now.getFullYear() + 1, 0, 1)
    prevFrom = new Date(now.getFullYear() - 1, 0, 1)
  } else {
    from = startOfMonth(now)
    to = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    prevFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  }

  const cur = filterRange(movements, from, to)
  const prev = filterRange(movements, prevFrom, from)
  const curT = sumMovements(cur, rate)
  const prevT = sumMovements(prev, rate)
  const byCat = expensesByCategory(cur, rate)

  const expenseChange = pctChange(curT.expense, prevT.expense)
  const incomeChange = pctChange(curT.income, prevT.income)

  // Category comparison (top 6) current vs previous.
  const prevByCat = new Map(expensesByCategory(prev, rate).map((s) => [s.categoryId, s.amount]))
  const comparison = byCat.slice(0, 6).map((s) => ({
    name: getCategory(s.categoryId).name,
    actual: Math.round(s.amount),
    anterior: Math.round(prevByCat.get(s.categoryId) ?? 0),
  }))

  // Impulsive spend over time (last 6 months).
  const impulsiveSeries = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => {
      const f = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      const t = new Date(now.getFullYear(), now.getMonth() - (5 - i) + 1, 1)
      const ms = filterRange(movements, f, t).filter((m) => m.categoryId === 'impulsivas')
      const val = ms.reduce((a, b) => a + toARS(b.amount, b.currency, rate), 0)
      return { label: new Intl.DateTimeFormat('es-AR', { month: 'short' }).format(f), value: Math.round(val) }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movements, rate])

  const RANGES: { value: Range; label: string }[] = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-100">Informes</h1>
          <p className="mt-1 text-sm text-ink-400">Tu evolución, comparaciones y patrones — todo en un lugar.</p>
        </div>
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-white/[0.02] p-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                range === r.value ? 'bg-white/[0.08] text-ink-100' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiCard label="Ingresos" value={formatMoney(curT.income)} change={incomeChange} positiveIsGood />
        <KpiCard label="Gastos" value={formatMoney(curT.expense)} change={expenseChange} positiveIsGood={false} />
        <KpiCard label="Ahorro" value={formatMoney(Math.max(0, curT.income - curT.expense))} />
        <KpiCard label="Patrimonio" value={formatCompact(d.netWorth)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Category comparison */}
        <Card>
          <SectionTitle action={<Badge tone="accent">vs. período anterior</Badge>}>Comparación por categoría</SectionTitle>
          {comparison.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={comparison} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tickMargin={8} interval={0} tick={{ fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  content={({ active, payload, label }) =>
                    active && payload?.length ? (
                      <div className="rounded-xl border border-white/[0.08] bg-ink-800/95 px-3 py-2 shadow-card">
                        <p className="text-[11px] text-ink-400">{String(label)}</p>
                        {payload.map((p) => (
                          <p key={p.dataKey} className="text-xs text-ink-200">
                            {p.dataKey === 'actual' ? 'Actual' : 'Anterior'}: {formatMoney(Number(p.value))}
                          </p>
                        ))}
                      </div>
                    ) : null
                  }
                />
                <Bar dataKey="anterior" radius={[4, 4, 0, 0]} fill="rgba(255,255,255,0.12)" maxBarSize={18} />
                <Bar dataKey="actual" radius={[4, 4, 0, 0]} maxBarSize={18}>
                  {comparison.map((c) => (
                    <Cell key={c.name} fill={categoryColor(byCat.find((s) => getCategory(s.categoryId).name === c.name)?.categoryId ?? 'otros')} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-16 text-center text-sm text-ink-500">Sin datos para este período.</p>
          )}
        </Card>

        {/* Distribution */}
        <Card>
          <SectionTitle>Distribución de gastos</SectionTitle>
          {byCat.length > 0 ? (
            <CategoryDonut data={byCat} />
          ) : (
            <p className="py-16 text-center text-sm text-ink-500">Sin gastos en este período.</p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Net worth evolution */}
        <Card>
          <SectionTitle action={<Badge tone="positive">6 meses</Badge>}>Evolución del patrimonio</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={d.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={8} />
              <YAxis hide domain={['dataMin - 400000', 'dataMax + 400000']} />
              <Tooltip
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <div className="rounded-xl border border-white/[0.08] bg-ink-800/95 px-3 py-2 shadow-card">
                      <p className="text-[11px] text-ink-400">{String(label)}</p>
                      <p className="text-sm font-semibold text-ink-100">{formatMoney(Number(payload[0].value))}</p>
                    </div>
                  ) : null
                }
              />
              <Line type="monotone" dataKey="value" stroke="#5ecb9e" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Impulsive spend */}
        <Card>
          <SectionTitle action={<Badge tone="attention">Compras impulsivas</Badge>}>Compras impulsivas por mes</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={impulsiveSeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={8} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <div className="rounded-xl border border-white/[0.08] bg-ink-800/95 px-3 py-2 shadow-card">
                      <p className="text-[11px] text-ink-400">{String(label)}</p>
                      <p className="text-sm font-semibold text-ink-100">{formatMoney(Number(payload[0].value))}</p>
                    </div>
                  ) : null
                }
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#e88f8f" maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-xs text-ink-400">Tenerlas a la vista ya es la mitad del camino. Vas bien.</p>
        </Card>
      </div>
    </div>
  )
}

function KpiCard({
  label,
  value,
  change,
  positiveIsGood = true,
}: {
  label: string
  value: string
  change?: number
  positiveIsGood?: boolean
}) {
  const showChange = change !== undefined && Number.isFinite(change) && Math.abs(change) >= 1
  const up = (change ?? 0) > 0
  const good = positiveIsGood ? up : !up
  return (
    <Card>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-1.5 text-xl font-semibold tracking-tight text-ink-100">{value}</p>
      {showChange && (
        <div className={`mt-1 inline-flex items-center gap-1 text-xs ${good ? 'text-positive' : 'text-ink-400'}`}>
          {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(change!).toFixed(0)}%
        </div>
      )}
    </Card>
  )
}
