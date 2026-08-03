import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Goal,
  MemoryEntry,
  Movement,
  Person,
  Settings,
  SpendQuality,
} from '../domain/types'
import { reinforceMemory } from '../ai/classifier'
import {
  SEED_GOALS,
  SEED_MEMORY,
  SEED_MOVEMENTS,
  SEED_NET_WORTH,
  SEED_PEOPLE,
  SEED_SETTINGS,
  SEED_USD_SAVINGS,
} from './seed'

let counter = 0
const uid = (p: string) => `${p}_${Date.now()}_${counter++}`

export interface AppState {
  settings: Settings
  movements: Movement[]
  people: Person[]
  goals: Goal[]
  memory: MemoryEntry[]
  baseNetWorth: number
  usdSavings: number

  // Movements
  addMovement: (m: Omit<Movement, 'id' | 'createdAt'>) => string
  addMovements: (ms: Array<Omit<Movement, 'id' | 'createdAt'>>) => void
  updateMovement: (id: string, patch: Partial<Movement>) => void
  deleteMovement: (id: string) => void
  setQuality: (id: string, quality: SpendQuality) => void

  // People
  addPerson: (p: Omit<Person, 'id' | 'createdAt'>) => string
  updatePerson: (id: string, patch: Partial<Person>) => void
  deletePerson: (id: string) => void

  // Goals
  addGoal: (g: Omit<Goal, 'id' | 'createdAt'>) => void
  updateGoal: (id: string, patch: Partial<Goal>) => void
  contributeToGoal: (id: string, amount: number) => void
  deleteGoal: (id: string) => void

  // Learning
  learn: (rawName: string, categoryId: string, opts?: { personId?: string; concept?: string }) => void

  // Settings
  updateSettings: (patch: Partial<Settings>) => void
  resetDemo: () => void
}

const seedState = () => ({
  settings: SEED_SETTINGS,
  movements: SEED_MOVEMENTS,
  people: SEED_PEOPLE,
  goals: SEED_GOALS,
  memory: SEED_MEMORY,
  baseNetWorth: SEED_NET_WORTH,
  usdSavings: SEED_USD_SAVINGS,
})

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...seedState(),

      addMovement: (m) => {
        const id = uid('mov')
        set((s) => ({ movements: [{ ...m, id, createdAt: new Date().toISOString() }, ...s.movements] }))
        return id
      },

      addMovements: (ms) =>
        set((s) => ({
          movements: [
            ...ms.map((m) => ({ ...m, id: uid('mov'), createdAt: new Date().toISOString() })),
            ...s.movements,
          ],
        })),

      updateMovement: (id, patch) =>
        set((s) => ({ movements: s.movements.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),

      deleteMovement: (id) => set((s) => ({ movements: s.movements.filter((m) => m.id !== id) })),

      setQuality: (id, quality) =>
        set((s) => ({ movements: s.movements.map((m) => (m.id === id ? { ...m, quality } : m)) })),

      addPerson: (p) => {
        const id = uid('person')
        set((s) => ({ people: [...s.people, { ...p, id, createdAt: new Date().toISOString() }] }))
        return id
      },

      updatePerson: (id, patch) =>
        set((s) => ({ people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),

      deletePerson: (id) => set((s) => ({ people: s.people.filter((p) => p.id !== id) })),

      addGoal: (g) =>
        set((s) => ({ goals: [...s.goals, { ...g, id: uid('goal'), createdAt: new Date().toISOString() }] })),

      updateGoal: (id, patch) =>
        set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),

      contributeToGoal: (id, amount) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === id ? { ...g, currentAmount: Math.max(0, g.currentAmount + amount) } : g,
          ),
        })),

      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      learn: (rawName, categoryId, opts) =>
        set((s) => ({ memory: reinforceMemory(s.memory, rawName, categoryId, opts) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetDemo: () => set(() => seedState()),
    }),
    {
      name: 'finanzia-store-v1',
      version: 1,
    },
  ),
)

/** Convenience selector hooks. */
export const useSettings = () => useStore((s) => s.settings)
export const useMovements = () => useStore((s) => s.movements)
export const useGoals = () => useStore((s) => s.goals)
export const usePeople = () => useStore((s) => s.people)
