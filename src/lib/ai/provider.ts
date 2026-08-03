import type { DraftMovement, MemoryEntry } from '../domain/types'
import { parseText } from './parser'
import { classify } from './classifier'

/**
 * AIProvider is the seam that isolates the rest of the app from *how* movements
 * are extracted and classified. The MVP ships `LocalAIProvider`, which runs a
 * real rules-based engine entirely on-device (no keys, no network). To enable
 * true screenshot vision + LLM classification later, implement this same
 * interface against an API and swap it in `getProvider()` — no UI changes.
 */
export interface AIProvider {
  /** Extract raw movements from recognized text (future: from an image too). */
  extractFromText(text: string, memory: MemoryEntry[]): Promise<DraftMovement[]>
  readonly name: string
  readonly supportsVision: boolean
}

let counter = 0
const uid = () => `draft_${Date.now()}_${counter++}`

export class LocalAIProvider implements AIProvider {
  readonly name = 'FinanzIA Local Engine'
  readonly supportsVision = false

  async extractFromText(text: string, memory: MemoryEntry[]): Promise<DraftMovement[]> {
    const rows = parseText(text)
    return rows.map((row) => {
      const c = classify(row.rawName, row.type, memory)
      return {
        id: uid(),
        rawName: row.rawName,
        name: row.rawName,
        amount: row.amount,
        currency: row.currency,
        date: row.date,
        type: row.type,
        categoryId: c.categoryId,
        confidence: c.confidence,
        needsReview: c.confidence !== 'high',
        suggestedPersonId: c.personId,
      }
    })
  }
}

let provider: AIProvider = new LocalAIProvider()

export function getProvider(): AIProvider {
  return provider
}

/** Allows future modules to inject a vision-capable provider. */
export function setProvider(p: AIProvider): void {
  provider = p
}
