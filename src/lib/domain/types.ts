/**
 * Domain model for FinanzIA.
 *
 * Designed to be future-proof: the shapes below already contemplate modules
 * that are NOT implemented in this MVP (investments, USD holdings, cards,
 * loans, multi-user, sync). Those fields are optional so the MVP stays lean
 * while the schema can grow without breaking migrations.
 */

export type CurrencyCode = 'ARS' | 'USD'

/** How confident the AI classifier is about a category assignment. */
export type ConfidenceLevel = 'high' | 'medium' | 'low'

export type MovementType = 'expense' | 'income' | 'transfer' | 'saving'

/** How much room there is to cut a given expense — the "financial traffic light". */
export type ReducibilityLevel = 'hard' | 'review' | 'opportunity'

/** Post-purchase satisfaction — the "quality of spend" signal. */
export type SpendQuality = 'good' | 'meh' | 'regret'

export interface Category {
  id: string
  name: string
  /** Parent category id for the two-level taxonomy (e.g. "Auto" under "Transporte"). */
  parentId?: string
  icon: string
  /** Default traffic-light bucket used by the assistant. */
  reducibility: ReducibilityLevel
}

export interface Person {
  id: string
  name: string
  relation: 'family' | 'friend' | 'work' | 'provider' | 'client' | 'other'
  /** The category this person's transfers usually map to. */
  usualCategoryId?: string
  /** What the transfers usually represent, e.g. "Obra social". */
  usualConcept?: string
  frequency?: 'once' | 'weekly' | 'monthly' | 'occasional'
  notes?: string
  createdAt: string
}

export interface Movement {
  id: string
  /** Raw merchant / counterparty text as it appeared in the source. */
  rawName: string
  /** Display name after normalization. */
  name: string
  amount: number
  currency: CurrencyCode
  date: string // ISO
  type: MovementType
  categoryId: string
  /** Set when the movement is a person-to-person transfer. */
  personId?: string
  confidence: ConfidenceLevel
  /** Whether the user has explicitly confirmed the classification. */
  confirmed: boolean
  source: 'screenshot' | 'manual' | 'seed'
  concept?: string
  /** Optional quality-of-spend rating. */
  quality?: SpendQuality
  createdAt: string
}

export interface Goal {
  id: string
  title: string
  icon: string
  targetAmount: number
  currentAmount: number
  currency: CurrencyCode
  color: string
  createdAt: string
  archived?: boolean
}

/**
 * A single learned association merchant/person -> category.
 * This is the AI's persistent memory; once learned it never asks again.
 */
export interface MemoryEntry {
  key: string // normalized merchant or person name
  categoryId: string
  concept?: string
  personId?: string
  /** Reinforced each time the user confirms. */
  weight: number
  updatedAt: string
}

/** A parsed-but-not-yet-committed movement from a screenshot/paste. */
export interface DraftMovement {
  id: string
  rawName: string
  name: string
  amount: number
  currency: CurrencyCode
  date: string
  type: MovementType
  categoryId: string
  confidence: ConfidenceLevel
  /** True when the app needs the user to answer something before saving. */
  needsReview: boolean
  suggestedPersonId?: string
}

/** Placeholder shapes for future modules — declared, not yet used by the UI. */
export interface FutureModules {
  investments?: unknown[]
  usdHoldings?: { amount: number; avgRate: number }
  cards?: unknown[]
  loans?: unknown[]
}

export interface Settings {
  currency: CurrencyCode
  usdRate: number // ARS per 1 USD, used for net-worth consolidation
  userName: string
  theme: 'dark' | 'light'
}
