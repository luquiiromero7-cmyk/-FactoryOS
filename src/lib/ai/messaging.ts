/**
 * Positive-messaging module.
 *
 * Product rule #1: the app NEVER generates guilt. No "te faltan X meses",
 * no "no llegás", no "estás atrasado". Every user-facing status string is
 * produced here so the tone is guaranteed by construction. Even a bad week is
 * framed as recoverable and the goal as fully achievable.
 */

export type Sentiment = 'great' | 'good' | 'steady' | 'soft'

const POOL: Record<Sentiment, string[]> = {
  great: ['Excelente semana', 'Buen trabajo', 'La rompiste', 'Semana impecable'],
  good: ['Venís muy bien', 'Seguí así', 'Buen ritmo', 'Mantuviste el control'],
  steady: ['Mantuviste tu ritmo de ahorro', 'Todo bajo control', 'Semana estable', 'Buen equilibrio'],
  soft: [
    'Esta semana aumentaron algunos gastos, pero el objetivo sigue completamente alcanzable',
    'Un par de gastos extra esta semana; nada que no se acomode',
    'Semana un poco más movida, y aun así vas bien encaminado',
  ],
}

/** Deterministic pick so the message is stable within a render. */
function pick(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length]
}

export function encouragement(sentiment: Sentiment, seed = 0): string {
  return pick(POOL[sentiment], seed)
}

/**
 * Map a savings-rate signal to a sentiment. `savingsRate` is savings as a share
 * of income for the period (0–1). Never returns anything negative.
 */
export function sentimentFromSavings(savingsRate: number): Sentiment {
  if (savingsRate >= 0.3) return 'great'
  if (savingsRate >= 0.15) return 'good'
  if (savingsRate >= 0.05) return 'steady'
  return 'soft'
}

/** Positive framing for goal progress — never mentions time remaining. */
export function goalMessage(progress: number, seed = 0): string {
  if (progress >= 1) return '¡Objetivo cumplido! Un golazo.'
  if (progress >= 0.75) return pick(['Estás muy cerca', 'La recta final', 'Cada vez más cerca'], seed)
  if (progress >= 0.4) return pick(['Vas por la mitad, muy bien', 'Buen avance', 'Paso firme'], seed)
  if (progress >= 0.1) return pick(['Arrancaste con buen pie', 'Primeros pasos, y van bien', 'Buen comienzo'], seed)
  return pick(['Todo empieza por el primer paso', 'Listo para arrancar', 'El mejor momento es ahora'], seed)
}
