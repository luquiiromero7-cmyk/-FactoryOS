/**
 * Built-in knowledge base of well-known merchants/services and their default
 * category. This is the AI's "prior knowledge" — anything here is classified
 * with high confidence out of the box, before any learning happens.
 *
 * Keys are normalized (lowercase, accent-free); matching is substring-based so
 * "PAGO NETFLIX.COM" still resolves to Netflix.
 */
export interface KnownMerchant {
  match: string[]
  display: string
  categoryId: string
}

export const KNOWN_MERCHANTS: KnownMerchant[] = [
  // Streaming / Suscripciones
  { match: ['netflix'], display: 'Netflix', categoryId: 'streaming' },
  { match: ['spotify'], display: 'Spotify', categoryId: 'suscripciones' },
  { match: ['disney'], display: 'Disney+', categoryId: 'streaming' },
  { match: ['hbo', 'max '], display: 'HBO Max', categoryId: 'streaming' },
  { match: ['youtube premium', 'youtubepremium'], display: 'YouTube Premium', categoryId: 'suscripciones' },
  { match: ['amazon prime', 'prime video'], display: 'Prime Video', categoryId: 'streaming' },
  { match: ['appletv', 'apple tv'], display: 'Apple TV+', categoryId: 'streaming' },
  { match: ['icloud', 'apple.com/bill'], display: 'iCloud', categoryId: 'suscripciones' },

  // Transporte
  { match: ['uber'], display: 'Uber', categoryId: 'uber' },
  { match: ['cabify'], display: 'Cabify', categoryId: 'transporte' },
  { match: ['didi'], display: 'DiDi', categoryId: 'transporte' },
  { match: ['sube'], display: 'SUBE', categoryId: 'transporte' },

  // Delivery
  { match: ['pedidosya', 'pedidos ya'], display: 'PedidosYa', categoryId: 'delivery' },
  { match: ['rappi'], display: 'Rappi', categoryId: 'delivery' },

  // Compras
  { match: ['mercado libre', 'mercadolibre', 'meli'], display: 'Mercado Libre', categoryId: 'compras' },
  { match: ['amazon'], display: 'Amazon', categoryId: 'compras' },

  // Combustible
  { match: ['ypf'], display: 'YPF', categoryId: 'combustible' },
  { match: ['shell'], display: 'Shell', categoryId: 'combustible' },
  { match: ['axion'], display: 'Axion', categoryId: 'combustible' },
  { match: ['puma energy', 'puma '], display: 'Puma', categoryId: 'combustible' },

  // Servicios / hogar (regionales)
  { match: ['litoral gas', 'litoralgas'], display: 'Litoral Gas', categoryId: 'servicios' },
  { match: ['aguas santafesinas', 'assa'], display: 'Aguas Santafesinas', categoryId: 'servicios' },
  { match: ['epe'], display: 'EPE', categoryId: 'servicios' },
  { match: ['edesur'], display: 'Edesur', categoryId: 'servicios' },
  { match: ['edenor'], display: 'Edenor', categoryId: 'servicios' },
  { match: ['metrogas'], display: 'Metrogas', categoryId: 'servicios' },
  { match: ['aysa'], display: 'AySA', categoryId: 'servicios' },

  // Telefonía / Internet
  { match: ['personal'], display: 'Personal', categoryId: 'telefonia' },
  { match: ['claro'], display: 'Claro', categoryId: 'telefonia' },
  { match: ['movistar'], display: 'Movistar', categoryId: 'telefonia' },
  { match: ['flow'], display: 'Flow', categoryId: 'telefonia' },
  { match: ['telecentro'], display: 'Telecentro', categoryId: 'telefonia' },
  { match: ['fibertel', 'cablevision'], display: 'Fibertel', categoryId: 'telefonia' },

  // Supermercados
  { match: ['coto'], display: 'Coto', categoryId: 'supermercado' },
  { match: ['carrefour'], display: 'Carrefour', categoryId: 'supermercado' },
  { match: ['dia %', 'supermercado dia', 'dia argentina'], display: 'Día', categoryId: 'supermercado' },
  { match: ['jumbo'], display: 'Jumbo', categoryId: 'supermercado' },
  { match: ['la anonima', 'anonima'], display: 'La Anónima', categoryId: 'supermercado' },
  { match: ['chango mas', 'changomas', 'walmart'], display: 'Changomas', categoryId: 'supermercado' },

  // Salud / Farmacia
  { match: ['farmacity'], display: 'Farmacity', categoryId: 'farmacia' },
  { match: ['farmacia'], display: 'Farmacia', categoryId: 'farmacia' },
  { match: ['osde'], display: 'OSDE', categoryId: 'salud' },
  { match: ['swiss medical'], display: 'Swiss Medical', categoryId: 'salud' },

  // Comida / cafés
  { match: ['starbucks'], display: 'Starbucks', categoryId: 'comida' },
  { match: ['mcdonald', 'mc donald'], display: "McDonald's", categoryId: 'comida' },
  { match: ['burger king'], display: 'Burger King', categoryId: 'comida' },
]

/** Combining diacritical marks range (U+0300–U+036F). */
const DIACRITICS = new RegExp('[\\u0300-\\u036f]', 'g')

/** Normalize text for matching: lowercase and strip accents. */
export function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(DIACRITICS, '').trim()
}

export function matchKnownMerchant(raw: string): KnownMerchant | undefined {
  const n = normalize(raw)
  return KNOWN_MERCHANTS.find((m) => m.match.some((frag) => n.includes(normalize(frag))))
}
