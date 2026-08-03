import type { CurrencyCode, MovementType } from '../domain/types'

/**
 * Screenshot / text parser.
 *
 * The product vision is: user shares a screenshot of their bank/wallet app and
 * the AI reads every visible movement. Real OCR + vision belongs behind the
 * `AIProvider` seam (see ai/provider.ts). For the MVP we implement a genuine
 * text parser that turns the recognized text (pasted by the user, or produced
 * by a future OCR pass) into structured movements. It is intentionally tolerant
 * of the messy way wallet apps lay out rows.
 */

export interface ParsedRow {
  rawName: string
  amount: number
  currency: CurrencyCode
  date: string // ISO
  type: MovementType
}

const MONTHS: Record<string, number> = {
  ene: 0, enero: 0, feb: 1, febrero: 1, mar: 2, marzo: 2, abr: 3, abril: 3,
  may: 4, mayo: 4, jun: 5, junio: 5, jul: 6, julio: 6, ago: 7, agosto: 7,
  sep: 8, sept: 8, septiembre: 8, oct: 9, octubre: 9, nov: 10, noviembre: 10,
  dic: 11, diciembre: 11,
}

/**
 * Match a money token: an optional sign/`$`, then digits using Argentine
 * grouping ("." thousands, "," decimals). We anchor on `$`, a sign, or a
 * decimal comma so we don't mistake a bare date number for an amount.
 */
const AMOUNT_RE = /(-)?\s*(?:\$|u\$s|usd)?\s*(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)/i

/** Parse "$ 12.500,50", "-1.234,00", "USD 40", "1200" into a number of pesos/units. */
function parseAmount(token: string): { amount: number; currency: CurrencyCode } | null {
  const currency: CurrencyCode = /usd|u\$s|dolar|dólar/i.test(token) ? 'USD' : 'ARS'
  const m = token.match(AMOUNT_RE)
  if (!m) return null
  const negative = m[1] === '-'
  let s = m[2]
  // Argentine convention: "." is always a thousands separator, "," the decimal.
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.')
  } else {
    s = s.replace(/\./g, '')
  }
  const value = parseFloat(s)
  if (Number.isNaN(value)) return null
  return { amount: negative ? -value : value, currency }
}

/** Best-effort date extraction; defaults to today when absent. */
function parseDate(line: string, fallback: Date): string {
  // dd/mm or dd/mm/yy(yy)
  const slash = line.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/)
  if (slash) {
    const d = parseInt(slash[1], 10)
    const mo = parseInt(slash[2], 10) - 1
    let y = slash[3] ? parseInt(slash[3], 10) : fallback.getFullYear()
    if (y < 100) y += 2000
    const dt = new Date(y, mo, d)
    if (!Number.isNaN(dt.getTime())) return dt.toISOString()
  }
  // "12 ene" / "3 de marzo"
  const named = line.toLowerCase().match(/\b(\d{1,2})\s*(?:de\s+)?([a-záéíóú]{3,})/)
  if (named && MONTHS[named[2].slice(0, 4)] !== undefined) {
    const d = parseInt(named[1], 10)
    const mo = MONTHS[named[2].slice(0, 4)] ?? MONTHS[named[2].slice(0, 3)]
    if (mo !== undefined) {
      const dt = new Date(fallback.getFullYear(), mo, d)
      if (!Number.isNaN(dt.getTime())) return dt.toISOString()
    }
  }
  return fallback.toISOString()
}

const INCOME_HINTS = /(ingreso|cobro|recib|acredit|dep[oó]sito|sueldo|transferencia recibida|te transfiri|pago recibido)/i
const NEGATIVE_HINTS = /(pago|compra|env[ií]o|transferencia enviada|d[eé]bito|extracci[oó]n|retiro)/i

/**
 * Parse a free-text block (one movement per line, or loosely structured) into
 * rows. Lines without a recognizable amount are skipped.
 */
export function parseText(input: string, referenceDate = new Date()): ParsedRow[] {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  const rows: ParsedRow[] = []

  for (const line of lines) {
    const parsed = parseAmount(line)
    if (!parsed) continue

    // The name is everything with the date and amount noise removed. Dates are
    // stripped first so the amount pass can't swallow the day/month digits.
    let name = line
      .replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g, ' ')
      .replace(/\b\d{1,2}\s*(?:de\s+)?(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-záéíóú]*\b/gi, ' ')
      .replace(new RegExp(AMOUNT_RE.source, 'gi'), ' ')
      .replace(/\$|u\$s|usd/gi, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s/\-–—]+|[\s/\-–—]+$/g, '')
      .trim()

    if (!name) name = 'Movimiento'

    const date = parseDate(line, referenceDate)

    let type: MovementType
    if (parsed.amount > 0 && INCOME_HINTS.test(line) && !NEGATIVE_HINTS.test(line)) {
      type = 'income'
    } else if (parsed.amount < 0 || NEGATIVE_HINTS.test(line)) {
      type = 'expense'
    } else {
      // Positive number without hints in a wallet screenshot is usually a spend.
      type = 'expense'
    }

    rows.push({
      rawName: name,
      amount: Math.abs(parsed.amount),
      currency: parsed.currency,
      date,
      type,
    })
  }

  return rows
}
