import type { SpendQuality } from '@/lib/domain/types'

const OPTIONS: { value: SpendQuality; emoji: string; label: string }[] = [
  { value: 'good', emoji: '😀', label: 'Sí' },
  { value: 'meh', emoji: '😐', label: 'Más o menos' },
  { value: 'regret', emoji: '🙁', label: 'No' },
]

/** Inline "¿valió la pena?" picker for the quality-of-spend signal. */
export function QualityPicker({
  value,
  onChange,
  size = 'md',
}: {
  value?: SpendQuality
  onChange: (q: SpendQuality) => void
  size?: 'sm' | 'md'
}) {
  return (
    <div className="flex items-center gap-1.5">
      {OPTIONS.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value}
            onClick={(e) => {
              e.stopPropagation()
              onChange(o.value)
            }}
            title={o.label}
            className={`flex items-center justify-center rounded-lg transition ${
              size === 'sm' ? 'h-7 w-7 text-sm' : 'h-9 w-9 text-lg'
            } ${active ? 'bg-accent/20 ring-1 ring-accent/40' : 'bg-white/[0.04] hover:bg-white/[0.08] grayscale hover:grayscale-0'}`}
          >
            <span className={active ? '' : ''}>{o.emoji}</span>
          </button>
        )
      })}
    </div>
  )
}

export function qualityEmoji(q?: SpendQuality): string | null {
  if (!q) return null
  return q === 'good' ? '😀' : q === 'meh' ? '😐' : '🙁'
}
