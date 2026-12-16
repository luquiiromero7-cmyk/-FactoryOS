import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, Wallet, Landmark, DollarSign, Target as TargetIcon, PiggyBank, Sparkles } from 'lucide-react'
import { Card, SectionTitle, Badge, ProgressRing, IconBubble } from '@/components/ui'
import { NetWorthChart, CategoryDonut, MiniBars } from '@/components/charts'
import { useDashboard } from '@/lib/store/derived'
import { useStore } from '@/lib/store/useStore'
import { formatMoney, formatCompact } from '@/lib/utils/format'
import { goalMessage } from '@/lib/ai/messaging'
import type { ReactNode } from 'react'

function Stat({
  icon,
  label,
  value,
  sub,
  accent,
  delay = 0,
}: {
  icon: ReactNode
  label: string
  value: string
  sub?: ReactNode
  accent?: string
  delay?: number
}) {
  return (
    <Card delay={delay} className="relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ background: accent ? `${accent}1f` : 'rgba(255,255,255,0.05)', color: accent ?? '#b4b4c0' }}
        >
          {icon}
        </div>
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-ink-100">{value}</p>
      {sub && <div className="mt-1.5 text-xs text-ink-400">{sub}</div>}
    </Card>
  )
}

export default function Dashboard() {
  const d = useDashboard()
  const userName = useStore((s) => s.settings.userName)

  const goal = d.activeGoal
  const goalProgress = goal ? goal.currentAmount / goal.targetAmount : 0

  const hour = new Date().getHours()
  const greeting = hour < 6 ? 'Buenas noches' : hour < 13 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <p className="text-sm text-ink-400">{greeting},</p>
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight text-ink-100 sm:text-3xl">{userName}</h1>
          <Link to="/movimientos" className="btn-primary hidden sm:inline-flex">
            <Sparkles className="h-4 w-4" />
            Cargar movimientos
          </Link>
        </div>
        <p className="mt-1 text-sm text-positive">{d.weekly.headline} · {d.weekly.insights[0]?.text}</p>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <Stat
          delay={0}
          icon={<Landmark className="h-5 w-5" />}
          label="Patrimonio total"
          value={formatMoney(d.netWorth)}
          accent="#7c8cf8"
          sub={<span className="inline-flex items-center gap-1 text-positive"><ArrowUpRight className="h-3 w-3" /> Evolución positiva</span>}
        />
        <Stat
          delay={0.05}
          icon={<Wallet className="h-5 w-5" />}
          label="Disponible"
          value={formatMoney(d.available)}
          accent="#5ecb9e"
        />
        <Stat
          delay={0.1}
          icon={<DollarSign className="h-5 w-5" />}
          label="Dólares ahorrados"
          value={`US$ ${d.usdSavings.toLocaleString('es-AR')}`}
          sub={<span>≈ {formatCompact(d.usdValue)}</span>}
          accent="#e8c26a"
        />
        <Stat
          delay={0.15}
          icon={<PiggyBank className="h-5 w-5" />}
          label="Ahorro del mes"
          value={formatMoney(d.savingThisMonth)}
          accent="#c78ae8"
        />
        <Stat
          delay={0.2}
          icon={<TargetIcon className="h-5 w-5" />}
          label="Objetivo actual"
          value={goal ? goal.title : '—'}
          sub={goal ? <span>{Math.round(goalProgress * 100)}% completado</span> : 'Creá tu primer objetivo'}
          accent={goal?.color ?? '#7c8cf8'}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card delay={0.1} className="lg:col-span-2">
          <SectionTitle action={<Badge tone="positive">6 meses</Badge>}>Evolución del patrimonio</SectionTitle>
          <NetWorthChart data={d.series} />
        </Card>
        <Card delay={0.15}>
          <SectionTitle action={<Badge>30 días</Badge>}>Gastos por categoría</SectionTitle>
          {d.byCategory.length > 0 ? (
            <CategoryDonut data={d.byCategory} />
          ) : (
            <p className="py-10 text-center text-sm text-ink-500">Sin gastos este mes todavía.</p>
          )}
        </Card>
      </div>

      {/* Goal + summaries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {goal && (
          <Card delay={0.1}>
            <SectionTitle action={<Link to="/objetivos" className="text-xs text-accent-soft hover:underline">Ver todos</Link>}>
              Objetivo actual
            </SectionTitle>
            <div className="flex items-center gap-5">
              <ProgressRing progress={goalProgress} color={goal.color}>
                <span className="text-lg font-semibold text-ink-100">{Math.round(goalProgress * 100)}%</span>
              </ProgressRing>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <IconBubble name={goal.icon} color={goal.color} size={32} />
                  <p className="truncate text-base font-semibold text-ink-100">{goal.title}</p>
                </div>
                <p className="mt-2 text-sm text-ink-300">
                  {formatMoney(goal.currentAmount)} <span className="text-ink-500">de {formatMoney(goal.targetAmount)}</span>
                </p>
                <p className="mt-1 text-xs text-positive">{goalMessage(goalProgress)}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Weekly summary */}
        <WeeklyCard />

        {/* Monthly summary */}
        <MonthlyCard />
      </div>

      {/* Weekly spend bars */}
      <Card delay={0.15}>
        <SectionTitle action={<Link to="/informes" className="text-xs text-accent-soft hover:underline">Ver informes</Link>}>
          Gasto semanal (últimas 6 semanas)
        </SectionTitle>
        <MiniBars data={d.weekBars} />
      </Card>
    </div>
  )
}

function WeeklyCard() {
  const d = useDashboard()
  const w = d.weekly
  return (
    <Card delay={0.15}>
      <SectionTitle action={<Badge tone="accent">Semana</Badge>}>Resumen semanal</SectionTitle>
      <p className="text-lg font-semibold tracking-tight text-ink-100">{w.headline}</p>
      <div className="mt-3 space-y-2">
        {w.insights.slice(0, 2).map((ins) => (
          <div key={ins.id} className="flex gap-2 text-sm">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
              ins.tone === 'positive' ? 'bg-positive' : ins.tone === 'suggestion' ? 'bg-accent' : 'bg-caution'
            }`} />
            <p className="text-ink-300">{ins.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-4 border-t border-white/[0.06] pt-3 text-xs">
        <div><span className="text-ink-500">Gastos</span> <span className="font-medium text-ink-200">{formatCompact(w.expense)}</span></div>
        <div><span className="text-ink-500">Ahorro</span> <span className="font-medium text-positive">{formatCompact(w.saving)}</span></div>
      </div>
    </Card>
  )
}

function MonthlyCard() {
  const d = useDashboard()
  const m = d.monthly
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      className="card p-5"
    >
      <SectionTitle action={<Badge tone="accent">Mes</Badge>}>Resumen mensual</SectionTitle>
      <p className="text-lg font-semibold tracking-tight text-ink-100">{m.headline}</p>
      <div className="mt-3 space-y-2">
        {m.insights.slice(0, 2).map((ins) => (
          <div key={ins.id} className="flex gap-2 text-sm">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
              ins.tone === 'positive' ? 'bg-positive' : ins.tone === 'suggestion' ? 'bg-accent' : 'bg-caution'
            }`} />
            <p className="text-ink-300">{ins.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-4 border-t border-white/[0.06] pt-3 text-xs">
        <div><span className="text-ink-500">Ingresos</span> <span className="font-medium text-ink-200">{formatCompact(m.income)}</span></div>
        <div><span className="text-ink-500">Gastos</span> <span className="font-medium text-ink-200">{formatCompact(m.expense)}</span></div>
      </div>
    </motion.div>
  )
}
