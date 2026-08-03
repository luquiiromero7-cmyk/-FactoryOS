import { CATEGORIES } from '@/lib/domain/categories'

/** Native-select based category picker — accessible and mobile-friendly. */
export function CategorySelect({
  value,
  onChange,
  className = '',
}: {
  value: string
  onChange: (id: string) => void
  className?: string
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`input ${className}`}>
      {CATEGORIES.map((c) => (
        <option key={c.id} value={c.id} className="bg-ink-800">
          {c.parentId ? `— ${c.name}` : c.name}
        </option>
      ))}
    </select>
  )
}
