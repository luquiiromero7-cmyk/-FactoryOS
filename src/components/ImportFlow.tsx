import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ImagePlus, ScanLine, Check, Sparkles, X } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { CategorySelect } from '@/components/ui/CategorySelect'
import { ConfidenceDot, IconBubble } from '@/components/ui'
import { getProvider } from '@/lib/ai/provider'
import { looksLikePerson } from '@/lib/ai/classifier'
import { useStore } from '@/lib/store/useStore'
import { getCategory } from '@/lib/domain/categories'
import { formatMoney, formatDate } from '@/lib/utils/format'
import type { DraftMovement, Person } from '@/lib/domain/types'

type Phase = 'input' | 'review'

const SAMPLE = `Netflix  -$8.990  05/08
Uber  -$4.300  06/08
Martín Romero  -$45.000  05/08
Aguas Santafesinas  -$12.400  08/08
Spotify  -$5.490  06/08
PedidosYa  -$9.800  09/08
Mercado Libre  -$28.700  20/08`

export function ImportFlow({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>('input')
  const [text, setText] = useState('')
  const [imageName, setImageName] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [drafts, setDrafts] = useState<DraftMovement[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  const memory = useStore((s) => s.memory)
  const people = useStore((s) => s.people)
  const addMovements = useStore((s) => s.addMovements)
  const learn = useStore((s) => s.learn)
  const addPerson = useStore((s) => s.addPerson)

  function reset() {
    setPhase('input')
    setText('')
    setImageName(null)
    setDrafts([])
    setAnalyzing(false)
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function analyze() {
    setAnalyzing(true)
    // Simulate the vision/OCR + classification latency for a premium feel.
    await new Promise((r) => setTimeout(r, 650))
    const result = await getProvider().extractFromText(text || SAMPLE, memory)
    setDrafts(result)
    setAnalyzing(false)
    setPhase('review')
  }

  function updateDraft(id: string, patch: Partial<DraftMovement>) {
    setDrafts((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  function confirmAll() {
    addMovements(
      drafts.map((d) => ({
        rawName: d.rawName,
        name: d.name,
        amount: d.amount,
        currency: d.currency,
        date: d.date,
        type: d.type,
        categoryId: d.categoryId,
        personId: d.suggestedPersonId,
        confidence: d.confidence,
        confirmed: true,
        source: 'screenshot' as const,
      })),
    )
    // Teach the AI from every confirmation so it never asks again.
    for (const d of drafts) {
      learn(d.rawName, d.categoryId, { personId: d.suggestedPersonId })
    }
    handleClose()
  }

  const needsReviewCount = drafts.filter((d) => d.needsReview).length

  return (
    <Modal open={open} onClose={handleClose} title="Cargar movimientos" maxWidth="max-w-2xl">
      {phase === 'input' && (
        <div className="space-y-5">
          <p className="text-sm text-ink-400">
            Compartí una captura de tu billetera o banco y la IA lee cada movimiento. También podés pegar el texto directamente.
          </p>

          <button
            onClick={() => fileRef.current?.click()}
            className="group flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] px-6 py-10 text-center transition hover:border-accent/40 hover:bg-white/[0.04]"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-soft transition group-hover:scale-105">
              <ImagePlus className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-ink-200">
                {imageName ? imageName : 'Subir captura de pantalla'}
              </p>
              <p className="mt-0.5 text-xs text-ink-500">Mercado Pago, banco, billetera… PNG o JPG</p>
            </div>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) {
                setImageName(f.name)
                // A real vision provider would OCR here. For the MVP we prefill the
                // editable text area so the user can paste/adjust the detected rows.
                if (!text) setText(SAMPLE)
              }
            }}
          />

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.06]" />
            <span className="text-xs text-ink-500">o pegá el texto</span>
            <div className="h-px flex-1 bg-white/[0.06]" />
          </div>

          <div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder={SAMPLE}
              className="input resize-none font-mono text-xs leading-relaxed"
            />
            <button
              onClick={() => setText(SAMPLE)}
              className="mt-2 text-xs text-accent-soft hover:underline"
            >
              Usar un ejemplo
            </button>
          </div>

          <div className="flex justify-end gap-2">
            <button onClick={handleClose} className="btn-ghost">Cancelar</button>
            <button onClick={analyze} disabled={analyzing} className="btn-primary disabled:opacity-60">
              {analyzing ? (
                <>
                  <ScanLine className="h-4 w-4 animate-pulse" />
                  Analizando…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analizar con IA
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {phase === 'review' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-300">
              Detecté <span className="font-semibold text-ink-100">{drafts.length}</span> movimientos.
              {needsReviewCount > 0 ? (
                <span className="text-caution"> {needsReviewCount} necesitan una confirmación.</span>
              ) : (
                <span className="text-positive"> Todo clasificado con confianza.</span>
              )}
            </p>
          </div>

          <div className="max-h-[46vh] space-y-2 overflow-y-auto pr-1">
            {drafts.map((d, i) => (
              <DraftRow
                key={d.id}
                draft={d}
                index={i}
                people={people}
                onChange={(patch) => updateDraft(d.id, patch)}
                onRemove={() => setDrafts((ds) => ds.filter((x) => x.id !== d.id))}
                onCreatePerson={(name, categoryId, concept) => {
                  const id = addPerson({
                    name,
                    relation: 'other',
                    usualCategoryId: categoryId,
                    usualConcept: concept,
                    frequency: 'occasional',
                  })
                  updateDraft(d.id, { suggestedPersonId: id, categoryId, confidence: 'high', needsReview: false })
                }}
              />
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4">
            <button onClick={() => setPhase('input')} className="btn-ghost">Atrás</button>
            <button onClick={confirmAll} disabled={drafts.length === 0} className="btn-primary disabled:opacity-60">
              <Check className="h-4 w-4" />
              Guardar {drafts.length} movimientos
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function DraftRow({
  draft,
  index,
  people,
  onChange,
  onRemove,
  onCreatePerson,
}: {
  draft: DraftMovement
  index: number
  people: Person[]
  onChange: (patch: Partial<DraftMovement>) => void
  onRemove: () => void
  onCreatePerson: (name: string, categoryId: string, concept: string) => void
}) {
  const cat = getCategory(draft.categoryId)
  const isPerson = looksLikePerson(draft.rawName)
  const [asking, setAsking] = useState(false)
  const [concept, setConcept] = useState('')

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
    >
      <div className="flex items-center gap-3">
        <IconBubble name={cat.icon} size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink-100">{draft.name}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-xs text-ink-500">{formatDate(draft.date)}</span>
            <ConfidenceDot level={draft.confidence} />
          </div>
        </div>
        <div className="text-right">
          <p className={`text-sm font-semibold ${draft.type === 'income' ? 'text-positive' : 'text-ink-100'}`}>
            {draft.type === 'income' ? '+' : '-'}{formatMoney(draft.amount, draft.currency)}
          </p>
        </div>
        <button onClick={onRemove} className="rounded-lg p-1 text-ink-500 hover:bg-white/[0.06] hover:text-attention">
          <X className="h-4 w-4" />
        </button>
      </div>

      {draft.needsReview && (
        <div className="mt-3 rounded-lg bg-white/[0.02] p-2.5">
          {isPerson && !asking && !draft.suggestedPersonId ? (
            <div>
              <p className="mb-2 text-xs text-ink-300">
                No conozco a <span className="font-medium text-ink-100">{draft.rawName}</span>. ¿Quién es?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {people.map((p) => (
                  <button
                    key={p.id}
                    onClick={() =>
                      onChange({
                        suggestedPersonId: p.id,
                        categoryId: p.usualCategoryId ?? draft.categoryId,
                        confidence: 'high',
                        needsReview: false,
                      })
                    }
                    className="chip bg-white/[0.06] text-ink-200 hover:bg-white/[0.1]"
                  >
                    {p.name}
                  </button>
                ))}
                <button onClick={() => setAsking(true)} className="chip bg-accent/15 text-accent-soft hover:bg-accent/25">
                  + Nueva persona
                </button>
              </div>
            </div>
          ) : isPerson && asking ? (
            <div className="space-y-2">
              <p className="text-xs text-ink-300">¿Qué representa normalmente esta transferencia?</p>
              <input
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Ej: Obra social, Asado…"
                className="input text-xs"
              />
              <div className="flex items-center gap-2">
                <CategorySelect value={draft.categoryId} onChange={(id) => onChange({ categoryId: id })} className="text-xs" />
                <button
                  onClick={() => onCreatePerson(draft.rawName, draft.categoryId, concept)}
                  className="btn-primary shrink-0 px-3 py-2 text-xs"
                >
                  Guardar
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-1.5 text-xs text-ink-300">Confirmá la categoría:</p>
              <CategorySelect
                value={draft.categoryId}
                onChange={(id) => onChange({ categoryId: id, confidence: 'high', needsReview: false })}
                className="text-xs"
              />
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}
