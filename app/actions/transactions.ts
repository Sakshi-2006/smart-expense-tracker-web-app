'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { ISO_DAY } from '@/lib/dates'
import { db } from '@/lib/db'
import { categories, transactions, type TransactionKind } from '@/lib/db/schema'
import { convertToBase, CURRENCIES } from '@/lib/money'
import { listCategories, listTransactionsInRange } from '@/lib/queries'
import { getCurrentUser } from '@/lib/session'

const transactionSchema = z.object({
  kind: z.enum(['EXPENSE', 'INCOME']),
  amount: z.coerce.number().positive().max(1_000_000_000),
  currency: z.enum(CURRENCIES),
  description: z.string().trim().min(1).max(200),
  categoryId: z.string().optional(),
  occurredOn: z.string().regex(ISO_DAY),
})

const importRowSchema = z.object({
  occurredOn: z.string().regex(ISO_DAY),
  description: z.string().trim().min(1).max(200),
  amount: z.number().positive().max(1_000_000_000),
  kind: z.enum(['EXPENSE', 'INCOME']),
  categoryId: z.string().nullable(),
})

const MAX_IMPORT_ROWS = 5000
const INSERT_CHUNK_SIZE = 500

async function isCategoryOfKind(userId: string, categoryId: string, kind: TransactionKind) {
  const [category] = await db
    .select({ type: categories.type })
    .from(categories)
    .where(and(eq(categories.id, categoryId), eq(categories.userId, userId)))
    .limit(1)
  return category?.type === kind
}

function dedupeKey(occurredOn: string, amount: number, kind: TransactionKind, description: string) {
  return `${occurredOn}|${amount.toFixed(2)}|${kind}|${description.trim().toLowerCase()}`
}

export async function createTransaction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Your session has expired. Sign in again.' }

  const parsed = transactionSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: 'Check the amount, date, and description, then try again.' }

  const { kind, amount, currency, description, occurredOn } = parsed.data
  const categoryId = parsed.data.categoryId || null
  if (categoryId && !(await isCategoryOfKind(user.id, categoryId, kind))) {
    return { error: 'Choose a category that matches the transaction type.' }
  }

  await db.insert(transactions).values({
    id: crypto.randomUUID(),
    userId: user.id,
    amount,
    currency,
    amountBase: convertToBase(amount, currency, user.baseCurrency),
    kind,
    description,
    categoryId,
    occurredOn,
    source: 'manual',
  })
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function deleteTransaction(id: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')

  await db.delete(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, user.id)))
  revalidatePath('/', 'layout')
}

export async function importTransactions(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Your session has expired. Sign in again.' }

  const currency = z.enum(CURRENCIES).safeParse(formData.get('currency'))
  if (!currency.success) return { error: 'Choose a currency for the import.' }

  let payload: unknown
  try {
    payload = JSON.parse(String(formData.get('rows') ?? '[]'))
  } catch {
    return { error: 'The import data could not be read. Try the file again.' }
  }

  const parsedRows = z.array(importRowSchema).max(MAX_IMPORT_ROWS).safeParse(payload)
  if (!parsedRows.success) return { error: `Import up to ${MAX_IMPORT_ROWS} rows at a time.` }
  const rows = parsedRows.data
  if (rows.length === 0) return { error: 'There are no rows to import.' }

  const days = rows.map((row) => row.occurredOn).sort()
  const [existing, ownedCategories] = await Promise.all([
    listTransactionsInRange(user.id, days[0], days[days.length - 1]),
    listCategories(user.id),
  ])
  const ownedCategoryIds = new Set(ownedCategories.map((category) => category.id))
  const seen = new Set(
    existing.map((row) => dedupeKey(row.occurredOn, row.amount, row.kind, row.description ?? '')),
  )

  const fresh: (typeof transactions.$inferInsert)[] = []
  let duplicates = 0
  for (const row of rows) {
    const key = dedupeKey(row.occurredOn, row.amount, row.kind, row.description)
    if (seen.has(key)) {
      duplicates++
      continue
    }
    seen.add(key)
    fresh.push({
      id: crypto.randomUUID(),
      userId: user.id,
      amount: row.amount,
      currency: currency.data,
      amountBase: convertToBase(row.amount, currency.data, user.baseCurrency),
      kind: row.kind,
      description: row.description,
      categoryId: row.categoryId && ownedCategoryIds.has(row.categoryId) ? row.categoryId : null,
      occurredOn: row.occurredOn,
      source: 'csv',
    })
  }

  for (let start = 0; start < fresh.length; start += INSERT_CHUNK_SIZE) {
    await db.insert(transactions).values(fresh.slice(start, start + INSERT_CHUNK_SIZE))
  }
  revalidatePath('/', 'layout')
  return {
    success: true,
    message: `Imported ${fresh.length} transactions and skipped ${duplicates} that already exist.`,
  }
}
