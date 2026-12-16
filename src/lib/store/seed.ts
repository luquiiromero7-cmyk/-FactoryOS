import type { Goal, MemoryEntry, Movement, Person, Settings } from '../domain/types'

const now = new Date()
function daysAgo(n: number): string {
  const d = new Date(now)
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

let seq = 0
const id = (p: string) => `${p}_${seq++}`

export const SEED_SETTINGS: Settings = {
  currency: 'ARS',
  usdRate: 1350,
  userName: 'Luqui',
  theme: 'dark',
}

export const SEED_PEOPLE: Person[] = [
  {
    id: 'person_papa',
    name: 'Martín Romero',
    relation: 'family',
    usualCategoryId: 'salud',
    usualConcept: 'Obra social',
    frequency: 'monthly',
    notes: 'Mi papá. Transferencias mensuales.',
    createdAt: daysAgo(120),
  },
  {
    id: 'person_juan',
    name: 'Juan Pérez',
    relation: 'friend',
    usualCategoryId: 'salidas',
    usualConcept: 'Asados / juntadas',
    frequency: 'occasional',
    notes: 'Amigo. Asados y juntadas.',
    createdAt: daysAgo(90),
  },
]

export const SEED_MEMORY: MemoryEntry[] = [
  {
    key: 'martin romero',
    categoryId: 'salud',
    concept: 'Obra social',
    personId: 'person_papa',
    weight: 4,
    updatedAt: daysAgo(20),
  },
  {
    key: 'juan perez',
    categoryId: 'salidas',
    concept: 'Asados / juntadas',
    personId: 'person_juan',
    weight: 3,
    updatedAt: daysAgo(15),
  },
]

interface SeedTx {
  name: string
  amount: number
  cat: string
  day: number
  type?: Movement['type']
  quality?: Movement['quality']
  personId?: string
  concept?: string
  confidence?: Movement['confidence']
}

// A believable ~6 weeks of activity.
const TX: SeedTx[] = [
  { name: 'Sueldo', amount: 920000, cat: 'ingresos', day: 30, type: 'income' },
  { name: 'Sueldo', amount: 920000, cat: 'ingresos', day: 1, type: 'income' },
  { name: 'Freelance diseño', amount: 180000, cat: 'ingresos', day: 12, type: 'income' },

  { name: 'Alquiler', amount: 340000, cat: 'alquiler', day: 3 },
  { name: 'Expensas', amount: 62000, cat: 'expensas', day: 3 },
  { name: 'EPE', amount: 28500, cat: 'servicios', day: 8 },
  { name: 'Aguas Santafesinas', amount: 12400, cat: 'servicios', day: 8 },
  { name: 'Litoral Gas', amount: 15800, cat: 'servicios', day: 9 },
  { name: 'Personal', amount: 18900, cat: 'telefonia', day: 10 },
  { name: 'Flow', amount: 21500, cat: 'telefonia', day: 10 },

  { name: 'Netflix', amount: 8990, cat: 'streaming', day: 5 },
  { name: 'Spotify', amount: 5490, cat: 'suscripciones', day: 6 },
  { name: 'Disney+', amount: 6990, cat: 'streaming', day: 7 },

  { name: 'Coto', amount: 74200, cat: 'supermercado', day: 4 },
  { name: 'Carrefour', amount: 51300, cat: 'supermercado', day: 14 },
  { name: 'La Anónima', amount: 38900, cat: 'supermercado', day: 22 },

  { name: 'PedidosYa', amount: 12400, cat: 'delivery', day: 2, quality: 'meh' },
  { name: 'PedidosYa', amount: 9800, cat: 'delivery', day: 9, quality: 'regret' },
  { name: 'Rappi', amount: 14200, cat: 'delivery', day: 16 },

  { name: 'Uber', amount: 4300, cat: 'uber', day: 1 },
  { name: 'Uber', amount: 3800, cat: 'uber', day: 6 },
  { name: 'Uber', amount: 5200, cat: 'uber', day: 11 },
  { name: 'YPF', amount: 32000, cat: 'combustible', day: 13 },

  { name: 'Mercado Libre', amount: 45900, cat: 'compras', day: 15, quality: 'good' },
  { name: 'Mercado Libre', amount: 28700, cat: 'impulsivas', day: 20, quality: 'regret' },
  { name: 'Farmacity', amount: 13600, cat: 'farmacia', day: 18 },

  { name: 'Martín Romero', amount: 45000, cat: 'salud', day: 5, personId: 'person_papa', concept: 'Obra social', confidence: 'high' },
  { name: 'Juan Pérez', amount: 22000, cat: 'salidas', day: 19, personId: 'person_juan', concept: 'Asado', confidence: 'high' },

  { name: 'Bar Belgrano', amount: 18500, cat: 'salidas', day: 7, quality: 'good' },
  { name: 'Salida cena', amount: 26400, cat: 'salidas', day: 21, quality: 'good' },
  { name: 'Cine', amount: 9200, cat: 'salidas', day: 24 },

  { name: 'Compra dólares', amount: 40, cat: 'dolares', day: 2, type: 'saving' },
  { name: 'Ahorro objetivo Auto', amount: 120000, cat: 'inversiones', day: 4, type: 'saving' },
]

export const SEED_MOVEMENTS: Movement[] = TX.map((t) => ({
  id: id('mov'),
  rawName: t.name,
  name: t.name,
  amount: t.amount,
  currency: t.cat === 'dolares' ? 'USD' : 'ARS',
  date: daysAgo(t.day),
  type: t.type ?? 'expense',
  categoryId: t.cat,
  personId: t.personId,
  confidence: t.confidence ?? 'high',
  confirmed: true,
  source: 'seed',
  concept: t.concept,
  quality: t.quality,
  createdAt: daysAgo(t.day),
}))

export const SEED_GOALS: Goal[] = [
  {
    id: 'goal_auto',
    title: 'Comprar un auto',
    icon: 'Car',
    targetAmount: 12_000_000,
    currentAmount: 4_680_000,
    currency: 'ARS',
    color: '#7c8cf8',
    createdAt: daysAgo(150),
  },
  {
    id: 'goal_viaje',
    title: 'Viaje',
    icon: 'Palmtree',
    targetAmount: 2_500_000,
    currentAmount: 1_950_000,
    currency: 'ARS',
    color: '#5ecb9e',
    createdAt: daysAgo(80),
  },
]

/** Consolidated starting net worth (ARS), used for the evolution chart base. */
export const SEED_NET_WORTH = 8_450_000
export const SEED_USD_SAVINGS = 1240 // USD held
