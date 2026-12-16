import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { Card, ProgressRing, IconBubble, EmptyState, Badge } from '@/components/ui'
import { Modal } from '@/components/ui/Modal'
import { useStore } from '@/lib/store/useStore'
import { formatMoney, formatCompact } from '@/lib/utils/format'
import { goalMessage } from '@/lib/ai/messaging'
import type { Goal } from '@/lib/domain/types'

const ICONS = ['Car', 'Home', 'Palmtree', 'GraduationCap', 'Plane', 'Gift', 'Laptop', 'Bike', 'HeartPulse', 'Gem']
const COLORS = ['#7c8cf8', '#5ecb9e', '#e8c26a', '#c78ae8', '#6ac6e8', '#e8a06a']

export default function Goals() {
  const goals = useStore((s) => s.goals)
  const addGoal = useStore((s) => s.addGoal)
  const contributeToGoal = useStore((s) => s.contributeToGoal)
  const deleteGoal = useStore((s) => s.deleteGoal)

  const [createOpen, setCreateOpen] = useState(false)
  const [contributing, setContributing] = useState<Goal | null>(null)
  const [amount, setAmount] = useState('')

  // New-goal form
  const [title, setTitle] = useState('')
  const [target, setTarget] = useState('')
  const [icon, setIcon] = useState('Car')
  const [color, setColor] = useState('#7c8cf8')

  function create() {
    if (!title || !target) return
    addGoal({
      title,
      targetAmount: Number(target.replace(/\D/g, '')) || 0,
      currentAmount: 0,
      currency: 'ARS',
      icon,
      color,
    })
    setTitle('')
    setTarget('')
    setIcon('Car')
    setColor('#7c8cf8')
    setCreateOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-100">Objetivos</h1>
          <p className="mt-1 text-sm text-ink-400">Cada peso te acerca. Sin cuentas regresivas, solo progreso.</p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nuevo objetivo
        </button>
      </div>

      {goals.length === 0 ? (
        <Card>
          <EmptyState
            icon="Target"
            title="Todavía no tenés objetivos"
            hint="Un auto, un viaje, lo que quieras. Definí una meta y seguí tu avance."
            action={<button onClick={() => setCreateOpen(true)} className="btn-primary">Crear objetivo</button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {goals.map((g, i) => {
            const progress = g.targetAmount > 0 ? g.currentAmount / g.targetAmount : 0
            return (
              <Card key={g.id} delay={i * 0.05}>
                <div className="flex items-start gap-5">
                  <ProgressRing progress={progress} color={g.color} size={104}>
                    <span className="text-xl font-semibold text-ink-100">{Math.round(progress * 100)}%</span>
                    <span className="text-[10px] uppercase tracking-widest text-ink-500">completo</span>
                  </ProgressRing>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <IconBubble name={g.icon} color={g.color} size={34} />
                      <h3 className="truncate text-base font-semibold text-ink-100">{g.title}</h3>
                    </div>
                    <p className="mt-3 text-lg font-semibold text-ink-100">{formatMoney(g.currentAmount)}</p>
                    <p className="text-xs text-ink-500">de {formatMoney(g.targetAmount)}</p>
                    <Badge tone="positive"><Sparkles className="h-3 w-3" /> {goalMessage(progress, i)}</Badge>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 border-t border-white/[0.06] pt-4">
                  <button
                    onClick={() => {
                      setContributing(g)
                      setAmount('')
                    }}
                    className="btn-primary flex-1"
                  >
                    Sumar ahorro
                  </button>
                  <button onClick={() => deleteGoal(g.id)} className="btn-ghost text-attention">Eliminar</button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create goal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Nuevo objetivo">
        <div className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Comprar un auto" className="input" />
          </div>
          <div>
            <label className="label">Monto objetivo</label>
            <input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              inputMode="numeric"
              placeholder="12000000"
              className="input"
            />
          </div>
          <div>
            <label className="label">Ícono</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map((ic) => (
                <button
                  key={ic}
                  onClick={() => setIcon(ic)}
                  className={`rounded-xl p-2 transition ${icon === ic ? 'ring-2 ring-accent' : 'ring-1 ring-white/[0.08]'}`}
                >
                  <IconBubble name={ic} color={color} size={32} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full transition ${color === c ? 'ring-2 ring-white/60 ring-offset-2 ring-offset-ink-850' : ''}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setCreateOpen(false)} className="btn-ghost">Cancelar</button>
            <button onClick={create} disabled={!title || !target} className="btn-primary disabled:opacity-60">Crear objetivo</button>
          </div>
        </div>
      </Modal>

      {/* Contribute */}
      <Modal open={!!contributing} onClose={() => setContributing(null)} title={`Sumar a "${contributing?.title ?? ''}"`}>
        {contributing && (
          <div className="space-y-4">
            <p className="text-sm text-ink-400">
              Llevás <span className="font-medium text-ink-200">{formatCompact(contributing.currentAmount)}</span> de{' '}
              {formatCompact(contributing.targetAmount)}.
            </p>
            <div>
              <label className="label">¿Cuánto sumás?</label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="numeric"
                placeholder="50000"
                className="input"
                autoFocus
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {[10000, 50000, 100000, 250000].map((v) => (
                <button key={v} onClick={() => setAmount(String(v))} className="chip bg-white/[0.06] text-ink-200 hover:bg-white/[0.1]">
                  +{formatCompact(v)}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setContributing(null)} className="btn-ghost">Cancelar</button>
              <button
                onClick={() => {
                  const v = Number(amount.replace(/\D/g, '')) || 0
                  if (v > 0) contributeToGoal(contributing.id, v)
                  setContributing(null)
                }}
                className="btn-primary"
              >
                Sumar ahorro
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
