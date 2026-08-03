import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Trash2, Filter } from 'lucide-react'
import { Card, IconBubble, ConfidenceDot, Badge, EmptyState } from '@/components/ui'
import { ImportFlow } from '@/components/ImportFlow'
import { QualityPicker, qualityEmoji } from '@/components/QualityPicker'
import { CategorySelect } from '@/components/ui/CategorySelect'
import { useStore } from '@/lib/store/useStore'
import { getCategory, TOP_CATEGORIES } from '@/lib/domain/categories'
import { formatMoney, formatRelativeDay } from '@/lib/utils/format'
import { reducibilityOf } from '@/lib/ai/insights'
import type { Movement } from '@/lib/domain/types'

const REDUCIBILITY_TONE = {
  hard: 'positive',
  review: 'caution',
  opportunity: 'attention',
} as const

function groupByDay(movements: Movement[]): [string, Movement[]][] {
  const map = new Map<string, Movement[]>()
  for (const m of movements) {
    const key = m.date.slice(0, 10)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(m)
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
}

export default function Movements() {
  const movements = useStore((s) => s.movements)
  const people = useStore((s) => s.people)
  const setQuality = useStore((s) => s.setQuality)
  const updateMovement = useStore((s) => s.updateMovement)
  const deleteMovement = useStore((s) => s.deleteMovement)

  const [importOpen, setImportOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState<string>('all')
  const [editing, setEditing] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return movements.filter((m) => {
      if (query && !m.name.toLowerCase().includes(query.toLowerCase())) return false
      if (catFilter !== 'all') {
        const cat = getCategory(m.categoryId)
        if (m.categoryId !== catFilter && cat.parentId !== catFilter) return false
      }
      return true
    })
  }, [movements, query, catFilter])

  const groups = groupByDay(filtered)
  const personName = (id?: string) => people.find((p) => p.id === id)?.name

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-100">Movimientos</h1>
          <p className="mt-1 text-sm text-ink-400">La IA lee tus capturas y clasifica todo por vos.</p>
        </div>
        <button onClick={() => setImportOpen(true)} className="btn-primary self-start">
          <Plus className="h-4 w-4" />
          Cargar movimientos
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar movimiento…"
            className="input pl-9"
          />
        </div>
        <div className="relative sm:w-56">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input pl-9">
            <option value="all" className="bg-ink-800">Todas las categorías</option>
            {TOP_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id} className="bg-ink-800">{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {groups.length === 0 ? (
        <Card>
          <EmptyState
            icon="ScanLine"
            title="Todavía no hay movimientos"
            hint="Cargá una captura de tu billetera y la IA hace el resto."
            action={<button onClick={() => setImportOpen(true)} className="btn-primary">Cargar ahora</button>}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {groups.map(([day, items]) => (
            <div key={day}>
              <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wide text-ink-500">
                {formatRelativeDay(day)}
              </p>
              <Card className="divide-y divide-white/[0.05] p-0">
                {items.map((m) => {
                  const cat = getCategory(m.categoryId)
                  const red = reducibilityOf(m.categoryId)
                  const isEditing = editing === m.id
                  return (
                    <div key={m.id} className="group px-4 py-3">
                      <div className="flex items-center gap-3">
                        <IconBubble name={cat.icon} size={40} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-medium text-ink-100">{m.name}</p>
                            {qualityEmoji(m.quality) && <span className="text-sm">{qualityEmoji(m.quality)}</span>}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <button
                              onClick={() => setEditing(isEditing ? null : m.id)}
                              className="text-xs text-ink-400 hover:text-accent-soft"
                            >
                              {cat.name}
                            </button>
                            {personName(m.personId) && (
                              <span className="text-xs text-ink-500">· {personName(m.personId)}</span>
                            )}
                            {m.concept && <span className="text-xs text-ink-500">· {m.concept}</span>}
                            <Badge tone={REDUCIBILITY_TONE[red]}>
                              {red === 'hard' ? 'Difícil de reducir' : red === 'review' ? 'Revisar' : 'Oportunidad'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <p className={`text-sm font-semibold tabular-nums ${m.type === 'income' ? 'text-positive' : 'text-ink-100'}`}>
                            {m.type === 'income' ? '+' : m.type === 'saving' ? '' : '-'}
                            {formatMoney(m.amount, m.currency)}
                          </p>
                          {!m.confirmed && <ConfidenceDot level={m.confidence} />}
                        </div>
                      </div>

                      <AnimatePresence>
                        {isEditing && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 flex flex-col gap-3 rounded-xl bg-white/[0.02] p-3 sm:flex-row sm:items-center">
                              <div className="flex-1">
                                <p className="label">Categoría</p>
                                <CategorySelect
                                  value={m.categoryId}
                                  onChange={(id) => updateMovement(m.id, { categoryId: id, confirmed: true, confidence: 'high' })}
                                />
                              </div>
                              <div>
                                <p className="label">¿Valió la pena?</p>
                                <QualityPicker value={m.quality} onChange={(q) => setQuality(m.id, q)} />
                              </div>
                              <button
                                onClick={() => {
                                  deleteMovement(m.id)
                                  setEditing(null)
                                }}
                                className="btn-ghost self-end text-attention"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </Card>
            </div>
          ))}
        </div>
      )}

      <ImportFlow open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}
