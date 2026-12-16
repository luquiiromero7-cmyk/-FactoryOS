import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from 'recharts'
import { getCategory, categoryColor } from '@/lib/domain/categories'
import { formatCompact, formatMoney } from '@/lib/utils/format'
import type { CategorySlice, NetWorthPoint } from '@/lib/utils/finance'

function TooltipBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-ink-800/95 px-3 py-2 shadow-card backdrop-blur">
      <p className="text-[11px] text-ink-400">{label}</p>
      <p className="text-sm font-semibold text-ink-100">{value}</p>
    </div>
  )
}

export function NetWorthChart({ data }: { data: NetWorthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 10, right: 6, left: 6, bottom: 0 }}>
        <defs>
          <linearGradient id="nw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c8cf8" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#7c8cf8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={10} />
        <YAxis hide domain={['dataMin - 500000', 'dataMax + 500000']} />
        <Tooltip
          cursor={{ stroke: 'rgba(255,255,255,0.12)' }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TooltipBox label={String(label)} value={formatMoney(Number(payload[0].value))} />
            ) : null
          }
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#7c8cf8"
          strokeWidth={2.5}
          fill="url(#nw)"
          dot={false}
          activeDot={{ r: 4, fill: '#7c8cf8', stroke: '#0f0f12', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function CategoryDonut({ data }: { data: CategorySlice[] }) {
  const top = data.slice(0, 6)
  const rest = data.slice(6).reduce((a, b) => a + b.amount, 0)
  const chartData = rest > 0 ? [...top, { categoryId: 'otros', amount: rest }] : top
  const total = data.reduce((a, b) => a + b.amount, 0)

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-[180px] w-[180px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="amount"
              nameKey="categoryId"
              innerRadius={62}
              outerRadius={86}
              paddingAngle={2}
              stroke="none"
            >
              {chartData.map((d) => (
                <Cell key={d.categoryId} fill={categoryColor(d.categoryId)} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <TooltipBox
                    label={getCategory(String(payload[0].name)).name}
                    value={formatMoney(Number(payload[0].value))}
                  />
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-widest text-ink-500">Total</span>
          <span className="text-lg font-semibold text-ink-100">{formatCompact(total)}</span>
        </div>
      </div>
      <div className="grid w-full grid-cols-1 gap-2">
        {chartData.map((d) => {
          const pct = total > 0 ? (d.amount / total) * 100 : 0
          return (
            <div key={d.categoryId} className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: categoryColor(d.categoryId) }} />
              <span className="flex-1 truncate text-sm text-ink-300">{getCategory(d.categoryId).name}</span>
              <span className="text-xs tabular-nums text-ink-500">{pct.toFixed(0)}%</span>
              <span className="w-16 text-right text-sm tabular-nums text-ink-200">{formatCompact(d.amount)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function MiniBars({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={120}>
      <BarChart data={data} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={8} />
        <Tooltip
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TooltipBox label={String(label)} value={formatMoney(Number(payload[0].value))} />
            ) : null
          }
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#7c8cf8" maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  )
}
