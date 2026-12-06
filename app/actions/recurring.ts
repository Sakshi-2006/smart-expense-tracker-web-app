'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { ISO_DAY } from '@/lib/dates'
import { db } from '@/lib/db'
import { categories, recurringRules, type TransactionKind } from '@/lib/db/schema'
import { CURRENCIES } from '@/lib/money'
import { getCurrentUser } from '@/lib/session'

const recurringSchema = z.object({
  description: z.string().trim().min(1).max(200),
  amount: z.coerce.number().positive().max(1_000_000_000),
  currency: z.enum(CURRENCIES),
  kind: z.enum(['EXPENSE', 'INCOME']),
  categoryId: z.string().optional(),
  frequency: z.enum(['weekly', 'monthly']),
  startOn: z.string().regex(ISO_DAY),
})

async function isCategoryOfKind(userId: string, categoryId: string, kind: TransactionKind) {
  const [category] = await db
    .select({ type: categories.type })
    .from(categories)
    .where(and(eq(categories.id, categoryId), eq(categories.userId, userId)))
    .limit(1)
  return category?.type === kind
}

export async function createRecurringRule(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Your session has expired. Sign in again.' }

  const parsed = recurringSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: 'Check the amount, start date, and description.' }

  const { description, amount, currency, kind, frequency, startOn } = parsed.data
  const categoryId = parsed.data.categoryId || null
  if (categoryId && !(await isCategoryOfKind(user.id, categoryId, kind))) {
    return { error: 'Choose a category that matches the transaction type.' }
  }

  // Occurrences up to today are materialized by the next page load (see processDueRecurring).
  await db.insert(recurringRules).values({
    id: crypto.randomUUID(),
    userId: user.id,
    description,
    amount,
    currency,
    kind,
    categoryId,
    frequency,
    nextRunOn: startOn,
    active: true,
  })
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function toggleRecurringRule(id: string, active: boolean) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')

  await db
    .update(recurringRules)
    .set({ active })
    .where(and(eq(recurringRules.id, id), eq(recurringRules.userId, user.id)))
  revalidatePath('/', 'layout')
}

export async function deleteRecurringRule(id: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')

  await db.delete(recurringRules).where(and(eq(recurringRules.id, id), eq(recurringRules.userId, user.id)))
  revalidatePath('/', 'layout')
}
