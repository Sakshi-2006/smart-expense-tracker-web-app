'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { db } from '@/lib/db'
import { budgets, categories, recurringRules, transactions } from '@/lib/db/schema'
import { listCategories } from '@/lib/queries'
import { getCurrentUser } from '@/lib/session'

const categorySchema = z.object({
  name: z.string().trim().min(1).max(60),
  type: z.enum(['EXPENSE', 'INCOME']),
})

export async function createCategory(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Your session has expired. Sign in again.' }

  const parsed = categorySchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: 'Enter a category name.' }

  const { name, type } = parsed.data
  const existing = await listCategories(user.id)
  if (existing.some((category) => category.type === type && category.name.toLowerCase() === name.toLowerCase())) {
    return { error: `"${name}" already exists.` }
  }

  await db.insert(categories).values({ id: crypto.randomUUID(), userId: user.id, name, type })
  revalidatePath('/', 'layout')
  return { success: true }
}

// Deleting a category keeps its transactions but uncategorizes them. Budgets scoped to it are removed,
// since they would otherwise silently become an all-expenses budget.
export async function deleteCategory(id: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')

  await db.transaction(async (tx) => {
    await tx.delete(categories).where(and(eq(categories.id, id), eq(categories.userId, user.id)))
    await tx
      .update(transactions)
      .set({ categoryId: null })
      .where(and(eq(transactions.categoryId, id), eq(transactions.userId, user.id)))
    await tx.delete(budgets).where(and(eq(budgets.categoryId, id), eq(budgets.userId, user.id)))
    await tx
      .update(recurringRules)
      .set({ categoryId: null })
      .where(and(eq(recurringRules.categoryId, id), eq(recurringRules.userId, user.id)))
  })
  revalidatePath('/', 'layout')
}
