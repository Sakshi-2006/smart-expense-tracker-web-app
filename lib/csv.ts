import type { TransactionKind } from '@/lib/db/schema'

export type ParsedRow = {
  occurredOn: string
  description: string
  amount: number
  kind: TransactionKind
}

export type CsvParseResult = {
  rows: ParsedRow[]
  skipped: number
  error?: string
}

const COLUMN_ALIASES = {
  date: ['date', 'transaction date', 'posted date', 'value date', 'posted'],
  description: ['description', 'details', 'narration', 'merchant', 'payee', 'memo'],
  amount: ['amount', 'transaction amount', 'value'],
}

// Negative amounts are expenses and positive amounts are income, matching most bank exports.
export function parseTransactionCsv(text: string): CsvParseResult {
  const [header, ...body] = parseCsv(text)
  if (!header) return { rows: [], skipped: 0, error: 'The file is empty.' }

  const dateIndex = findColumn(header, COLUMN_ALIASES.date)
  const descriptionIndex = findColumn(header, COLUMN_ALIASES.description)
  const amountIndex = findColumn(header, COLUMN_ALIASES.amount)
  if (dateIndex === -1 || descriptionIndex === -1 || amountIndex === -1) {
    return {
      rows: [],
      skipped: 0,
      error: 'The header row needs date, description, and amount columns.',
    }
  }

  const rows: ParsedRow[] = []
  let skipped = 0
  for (const cells of body) {
    const occurredOn = parseDate(cells[dateIndex] ?? '')
    const amount = parseAmount(cells[amountIndex] ?? '')
    const description = (cells[descriptionIndex] ?? '').trim()
    if (!occurredOn || amount === null || amount === 0 || !description) {
      skipped++
      continue
    }
    rows.push({
      occurredOn,
      description,
      amount: Math.abs(amount),
      kind: amount < 0 ? 'EXPENSE' : 'INCOME',
    })
  }

  return { rows, skipped }
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      if (row.some((cell) => cell.trim() !== '')) rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }

  row.push(field)
  if (row.some((cell) => cell.trim() !== '')) rows.push(row)
  return rows
}

function findColumn(header: string[], aliases: string[]): number {
  const normalized = header.map((cell) => cell.trim().toLowerCase())
  for (const alias of aliases) {
    const index = normalized.indexOf(alias)
    if (index !== -1) return index
  }
  return -1
}

function parseDate(raw: string): string | null {
  const value = raw.trim()
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (isoMatch) return validIsoDay(`${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`)

  const dayFirstMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(value)
  if (dayFirstMatch) {
    const [, day, month, year] = dayFirstMatch
    return validIsoDay(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`)
  }
  return null
}

function validIsoDay(day: string): string | null {
  const parsed = new Date(`${day}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(day) ? null : day
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/[^\d.\-()]/g, '')
  if (!cleaned) return null
  const isNegative = cleaned.startsWith('(') || cleaned.startsWith('-')
  const magnitude = Number(cleaned.replace(/[()-]/g, ''))
  if (!Number.isFinite(magnitude)) return null
  return isNegative ? -magnitude : magnitude
}
