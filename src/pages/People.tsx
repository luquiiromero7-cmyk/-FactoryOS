import { useMemo, useState } from 'react'
import { Plus, ArrowRight } from 'lucide-react'
import { Card, EmptyState, Badge } from '@/components/ui'
import { Modal } from '@/components/ui/Modal'
import { CategorySelect } from '@/components/ui/CategorySelect'
import { useStore } from '@/lib/store/useStore'
import { getCategory } from '@/lib/domain/categories'
import { formatMoney, initials } from '@/lib/utils/format'
import { toARS } from '@/lib/utils/finance'
import type { Person } from '@/lib/domain/types'

const RELATIONS: { value: Person['relation']; label: string }[] = [
  { value: 'family', label: 'Familia' },
  { value: 'friend', label: 'Amigo' },
  { value: 'work', label: 'Trabajo' },
  { value: 'provider', label: 'Proveedor' },
  { value: 'client', label: 'Cliente' },
  { value: 'other', label: 'Otro' },
]

const FREQS: { value: NonNullable<Person['frequency']>; label: string }[] = [
  { value: 'monthly', label: 'Mensual' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'occasional', label: 'Ocasional' },
  { value: 'once', label: 'Una vez' },
]

const RELATION_TONE = {
  family: 'accent',
  friend: 'positive',
  work: 'caution',
  provider: 'neutral',
  client: 'neutral',
  other: 'neutral',
} as const

const AVATAR_COLORS = ['#7c8cf8', '#5ecb9e', '#e8c26a', '#c78ae8', '#6ac6e8', '#e8a06a']

export default function People() {
  const people = useStore((s) => s.people)
  const movements = useStore((s) => s.movements)
  const rate = useStore((s) => s.settings.usdRate)
  const addPerson = useStore((s) => s.addPerson)
  const updatePerson = useStore((s) => s.updatePerson)
  const deletePerson = useStore((s) => s.deletePerson)
  const learn = useStore((s) => s.learn)

  const [editing, setEditing] = useState<Person | null>(null)
  const [creating, setCreating] = useState(false)

  const totals = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>()
    for (const m of movements) {
      if (!m.personId) continue
      const cur = map.get(m.personId) ?? { total: 0, count: 0 }
      cur.total += toARS(m.amount, m.currency, rate)
      cur.count += 1
      map.set(m.personId, cur)
    }
    return map
  }, [movements, rate])

  const draft = editing ?? (creating ? blankPerson() : null)

  function save(p: Person) {
    if (editing) {
      updatePerson(p.id, p)
    } else {
      const id = addPerson({
        name: p.name,
        relation: p.relation,
        usualCategoryId: p.usualCategoryId,
        usualConcept: p.usualConcept,
        frequency: p.frequency,
        notes: p.notes,
      })
      // Seed the AI memory so it never asks about this person again.
      if (p.usualCategoryId) learn(p.name, p.usualCategoryId, { personId: id, concept: p.usualConcept })
    }
    setEditing(null)
    setCreating(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-100">Personas</h1>
          <p className="mt-1 text-sm text-ink-400">La memoria de la IA. Una vez que aprende, no vuelve a preguntar.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nueva persona
        </button>
      </div>

      {people.length === 0 ? (
        <Card>
          <EmptyState
            icon="Users"
            title="Sin personas todavía"
            hint="Cuando cargues una transferencia a alguien nuevo, la IA te preguntará quién es y lo recordará acá."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p, i) => {
            const t = totals.get(p.id)
            const color = AVATAR_COLORS[i % AVATAR_COLORS.length]
            return (
              <Card key={p.id} delay={i * 0.05} interactive onClick={() => setEditing(p)}>
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-semibold"
                    style={{ background: `${color}22`, color }}
                  >
                    {initials(p.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-100">{p.name}</p>
                    <Badge tone={RELATION_TONE[p.relation]}>{RELATIONS.find((r) => r.value === p.relation)?.label}</Badge>
                  </div>
                </div>

                {/* Learned association chain */}
                {(p.usualConcept || p.usualCategoryId) && (
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-white/[0.02] p-2.5 text-xs text-ink-300">
                    <span className="font-medium text-ink-200">{p.name.split(' ')[0]}</span>
                    {p.usualCategoryId && (
                      <>
                        <ArrowRight className="h-3 w-3 text-ink-500" />
                        <span>{getCategory(p.usualCategoryId).name}</span>
                      </>
                    )}
                    {p.usualConcept && (
                      <>
                        <ArrowRight className="h-3 w-3 text-ink-500" />
                        <span>{p.usualConcept}</span>
                      </>
                    )}
                  </div>
                )}

                {t && (
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                    <span className="text-ink-500">{t.count} movimientos</span>
                    <span className="font-medium text-ink-200">{formatMoney(t.total)}</span>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <PersonModal
        person={draft}
        onClose={() => {
          setEditing(null)
          setCreating(false)
        }}
        onSave={save}
        onDelete={
          editing
            ? () => {
                deletePerson(editing.id)
                setEditing(null)
              }
            : undefined
        }
      />
    </div>
  )
}

function blankPerson(): Person {
  return {
    id: 'new',
    name: '',
    relation: 'family',
    frequency: 'monthly',
    createdAt: new Date().toISOString(),
  }
}

function PersonModal({
  person,
  onClose,
  onSave,
  onDelete,
}: {
  person: Person | null
  onClose: () => void
  onSave: (p: Person) => void
  onDelete?: () => void
}) {
  const [form, setForm] = useState<Person | null>(person)

  // Sync when the selected person changes.
  if (person && form?.id !== person.id) setForm(person)

  if (!person || !form) return <Modal open={false} onClose={onClose}>{null}</Modal>

  const set = (patch: Partial<Person>) => setForm({ ...form, ...patch })

  return (
    <Modal open={!!person} onClose={onClose} title={person.id === 'new' ? 'Nueva persona' : 'Editar persona'}>
      <div className="space-y-4">
        <div>
          <label className="label">Nombre</label>
          <input value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Martín Romero" className="input" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Relación</label>
            <select value={form.relation} onChange={(e) => set({ relation: e.target.value as Person['relation'] })} className="input">
              {RELATIONS.map((r) => (
                <option key={r.value} value={r.value} className="bg-ink-800">{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Frecuencia</label>
            <select value={form.frequency} onChange={(e) => set({ frequency: e.target.value as Person['frequency'] })} className="input">
              {FREQS.map((f) => (
                <option key={f.value} value={f.value} className="bg-ink-800">{f.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Categoría habitual</label>
          <CategorySelect value={form.usualCategoryId ?? 'familia'} onChange={(id) => set({ usualCategoryId: id })} />
        </div>

        <div>
          <label className="label">Concepto habitual</label>
          <input
            value={form.usualConcept ?? ''}
            onChange={(e) => set({ usualConcept: e.target.value })}
            placeholder="Obra social, Asados…"
            className="input"
          />
        </div>

        <div>
          <label className="label">Comentarios</label>
          <textarea
            value={form.notes ?? ''}
            onChange={(e) => set({ notes: e.target.value })}
            rows={2}
            placeholder="Mi papá. Transferencias mensuales."
            className="input resize-none"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {onDelete ? (
            <button onClick={onDelete} className="btn-ghost text-attention">Eliminar</button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-ghost">Cancelar</button>
            <button onClick={() => onSave(form)} disabled={!form.name} className="btn-primary disabled:opacity-60">Guardar</button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
