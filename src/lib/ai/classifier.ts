import type { ConfidenceLevel, MemoryEntry, MovementType } from '../domain/types'
import { matchKnownMerchant, normalize } from '../domain/knownMerchants'

export interface Classification {
  categoryId: string
  confidence: ConfidenceLevel
  personId?: string
  concept?: string
  /** Human-readable reason, surfaced in the UI for transparency. */
  reason: string
}

/**
 * Classify a movement using, in priority order:
 *   1. Learned memory (highest confidence — the AI never re-asks).
 *   2. Built-in merchant knowledge base.
 *   3. Heuristics on the movement type.
 * Confidence drives the traffic-light UX: high = silent, medium = confirm,
 * low = ask for a category.
 */
export function classify(
  rawName: string,
  type: MovementType,
  memory: MemoryEntry[],
): Classification {
  const key = normalize(rawName)

  // 1. Memory — an exact/contained learned association.
  const learned = memory
    .filter((m) => key.includes(m.key) || m.key.includes(key))
    .sort((a, b) => b.weight - a.weight)[0]
  if (learned) {
    return {
      categoryId: learned.categoryId,
      confidence: 'high',
      personId: learned.personId,
      concept: learned.concept,
      reason: 'Lo aprendí de vos anteriormente',
    }
  }

  // 2. Known merchant.
  const known = matchKnownMerchant(rawName)
  if (known) {
    return {
      categoryId: known.categoryId,
      confidence: 'high',
      reason: `Reconocí a ${known.display}`,
    }
  }

  // 3. Type heuristics.
  if (type === 'income') {
    return { categoryId: 'ingresos', confidence: 'medium', reason: 'Parece un ingreso' }
  }

  // Looks like a person (two capitalized words, no digits) -> transfer, low conf.
  const looksLikePerson = /^[a-záéíóúñ]+\s+[a-záéíóúñ]+$/i.test(rawName.trim()) &&
    !/\d/.test(rawName)
  if (looksLikePerson) {
    return {
      categoryId: 'otros',
      confidence: 'low',
      reason: 'Parece una persona que todavía no conozco',
    }
  }

  return { categoryId: 'otros', confidence: 'low', reason: 'No estoy seguro de esta categoría' }
}

/** Does the raw name look like a person's full name (for the People flow)? */
export function looksLikePerson(rawName: string): boolean {
  return /^[a-záéíóúñ]+(\s+[a-záéíóúñ]+){1,2}$/i.test(rawName.trim()) && !/\d/.test(rawName)
}

/** Create or reinforce a memory entry from a confirmed classification. */
export function reinforceMemory(
  memory: MemoryEntry[],
  rawName: string,
  categoryId: string,
  opts: { personId?: string; concept?: string } = {},
): MemoryEntry[] {
  const key = normalize(rawName)
  const existing = memory.find((m) => m.key === key)
  if (existing) {
    return memory.map((m) =>
      m.key === key
        ? {
            ...m,
            categoryId,
            personId: opts.personId ?? m.personId,
            concept: opts.concept ?? m.concept,
            weight: m.weight + 1,
            updatedAt: new Date().toISOString(),
          }
        : m,
    )
  }
  return [
    ...memory,
    {
      key,
      categoryId,
      personId: opts.personId,
      concept: opts.concept,
      weight: 1,
      updatedAt: new Date().toISOString(),
    },
  ]
}
