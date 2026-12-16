import type { Category } from './types'

/**
 * The full category taxonomy requested by the product brief, modeled as a
 * two-level tree (parent -> children). Every category carries a default
 * reducibility bucket for the financial traffic light.
 */
export const CATEGORIES: Category[] = [
  // Vivienda
  { id: 'vivienda', name: 'Vivienda', icon: 'Home', reducibility: 'hard' },
  { id: 'alquiler', name: 'Alquiler', parentId: 'vivienda', icon: 'KeyRound', reducibility: 'hard' },
  { id: 'expensas', name: 'Expensas', parentId: 'vivienda', icon: 'Building2', reducibility: 'hard' },
  { id: 'impuestos', name: 'Impuestos', parentId: 'vivienda', icon: 'Landmark', reducibility: 'hard' },
  { id: 'servicios', name: 'Servicios', parentId: 'vivienda', icon: 'Plug', reducibility: 'hard' },

  // Alimentación
  { id: 'supermercado', name: 'Supermercado', icon: 'ShoppingCart', reducibility: 'hard' },
  { id: 'comida', name: 'Comida', icon: 'UtensilsCrossed', reducibility: 'review' },
  { id: 'delivery', name: 'Delivery', icon: 'Bike', reducibility: 'review' },

  // Transporte
  { id: 'transporte', name: 'Transporte', icon: 'Bus', reducibility: 'review' },
  { id: 'uber', name: 'Uber', parentId: 'transporte', icon: 'Car', reducibility: 'review' },
  { id: 'combustible', name: 'Combustible', parentId: 'transporte', icon: 'Fuel', reducibility: 'review' },
  { id: 'auto', name: 'Auto', parentId: 'transporte', icon: 'Car', reducibility: 'review' },
  { id: 'moto', name: 'Moto', parentId: 'transporte', icon: 'Bike', reducibility: 'review' },

  // Vida
  { id: 'mascotas', name: 'Mascotas', icon: 'PawPrint', reducibility: 'review' },
  { id: 'salud', name: 'Salud', icon: 'HeartPulse', reducibility: 'hard' },
  { id: 'farmacia', name: 'Farmacia', parentId: 'salud', icon: 'Pill', reducibility: 'hard' },
  { id: 'streaming', name: 'Streaming', icon: 'Clapperboard', reducibility: 'review' },
  { id: 'suscripciones', name: 'Suscripciones', icon: 'RefreshCw', reducibility: 'review' },
  { id: 'educacion', name: 'Educación', icon: 'GraduationCap', reducibility: 'hard' },
  { id: 'trabajo', name: 'Trabajo', icon: 'Briefcase', reducibility: 'hard' },
  { id: 'telefonia', name: 'Telefonía', icon: 'Smartphone', reducibility: 'review' },

  // Social
  { id: 'familia', name: 'Familia', icon: 'Users', reducibility: 'hard' },
  { id: 'amigos', name: 'Amigos', icon: 'PartyPopper', reducibility: 'opportunity' },
  { id: 'salidas', name: 'Salidas', icon: 'Wine', reducibility: 'opportunity' },
  { id: 'regalos', name: 'Regalos', icon: 'Gift', reducibility: 'review' },
  { id: 'vacaciones', name: 'Vacaciones', icon: 'Palmtree', reducibility: 'review' },

  // Compras
  { id: 'compras', name: 'Compras', icon: 'ShoppingBag', reducibility: 'review' },
  { id: 'impulsivas', name: 'Compras impulsivas', icon: 'Sparkles', reducibility: 'opportunity' },

  // Patrimonio
  { id: 'inversiones', name: 'Inversiones', icon: 'TrendingUp', reducibility: 'hard' },
  { id: 'dolares', name: 'Dólares', icon: 'DollarSign', reducibility: 'hard' },
  { id: 'prestamos', name: 'Préstamos', icon: 'HandCoins', reducibility: 'hard' },

  // Ingresos
  { id: 'ingresos', name: 'Ingresos', icon: 'ArrowDownToLine', reducibility: 'hard' },
  { id: 'comisiones', name: 'Comisiones', icon: 'Percent', reducibility: 'review' },

  { id: 'otros', name: 'Otros', icon: 'CircleDashed', reducibility: 'review' },
]

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
)

export function getCategory(id: string): Category {
  return CATEGORY_MAP[id] ?? CATEGORY_MAP['otros']
}

/** Top-level categories only (no parent) — used for grouped selectors and charts. */
export const TOP_CATEGORIES = CATEGORIES.filter((c) => !c.parentId)

/** Stable-ish color per category for charts (calm, low-saturation hues). */
const CHART_HUES = [
  '#7c8cf8', '#5ecb9e', '#e8c26a', '#c78ae8', '#6ac6e8',
  '#e8a06a', '#9ae87c', '#e88fb4', '#8a9ae8', '#5ecbc1',
  '#d0d06a', '#b48ae8', '#e8746a', '#7ce8c6', '#e8c26a',
]

export function categoryColor(id: string): string {
  const idx = CATEGORIES.findIndex((c) => c.id === id)
  return CHART_HUES[(idx < 0 ? 0 : idx) % CHART_HUES.length]
}
