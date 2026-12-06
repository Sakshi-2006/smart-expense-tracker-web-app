'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { currentMonth, monthRange, todayISO, weekRange } from '@/lib/dates'
import { db } from '@/lib/db'
import { budgets, categories } from '@/lib/db/schema'
import { listBudgets } from '@/lib/queries'
import { getCurrentUser } from '@/lib/session'

const budgetSchema = z.object({
  categoryId: z.string().optional(),
  period: z.enum(['weekly', 'monthly']),
  amount: z.coerce.number().positive().max(1_000_000_000),
})

export async function createBudget(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Your session has expired. Sign in again.' }

  const parsed = budgetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: 'Enter a positive amount and choose a period.' }

  const { period, amount } = parsed.data
  const categoryId = parsed.data.categoryId || null
  if (categoryId) {
    const [category] = await db
      .select({ type: categories.type })
      .from(categories)
      .where(and(eq(categories.id, categoryId), eq(categories.userId, user.id)))
      .limit(1)
    if (category?.type !== 'EXPENSE') return { error: 'Choose an expense category.' }
  }

  const existing = await listBudgets(user.id)
  if (existing.some((budget) => (budget.categoryId ?? null) === categoryId && budget.period === period)) {
    return { error: 'A budget with this scope and period already exists.' }
  }

  const startOn = period === 'weekly' ? weekRange(todayISO()).start : monthRange(currentMonth()).start
  await db.insert(budgets).values({
    id: crypto.randomUUID(),
    userId: user.id,
    categoryId,
    period,
    amount,
    currency: user.baseCurrency,
    startOn,
  })
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function deleteBudget(id: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Unauthorized')

  await db.delete(budgets).where(and(eq(budgets.id, id), eq(budgets.userId, user.id)))
  revalidatePath('/', 'layout')
}
