import { count, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { auth } from '@/lib/auth'
import { DEFAULT_CATEGORIES } from '@/lib/categorize'
import { db } from '@/lib/db'
import { categories } from '@/lib/db/schema'
import { processDueRecurring } from '@/lib/recurring'
import { isCurrency, type Currency } from '@/lib/money'

export type AppUser = {
  id: string
  name: string
  email: string
  baseCurrency: Currency
}

export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  const result = await auth.api.getSession({ headers: await headers() })
  if (!result) return null
  const { user } = result
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    baseCurrency: isCurrency(user.currency) ? user.currency : 'INR',
  }
})

export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')
  await ensureDefaultCategories(user.id)
  await processDueRecurring(user.id, user.baseCurrency)
  return user
}

async function ensureDefaultCategories(userId: string) {
  const [existing] = await db
    .select({ total: count() })
    .from(categories)
    .where(eq(categories.userId, userId))
  if (existing.total > 0) return

  await db.insert(categories).values(
    DEFAULT_CATEGORIES.map((category) => ({
      id: crypto.randomUUID(),
      userId,
      name: category.name,
      type: category.type,
    })),
  )
}
