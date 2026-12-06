import { and, eq, lte } from 'drizzle-orm'
import { db } from '@/lib/db'
import { recurringRules, transactions } from '@/lib/db/schema'
import { addInterval, todayISO } from '@/lib/dates'
import { convertToBase, isCurrency, type Currency } from '@/lib/money'

// Materializes every due occurrence of the user's active rules. Each step advances the rule
// only if its nextRunOn still matches, so concurrent requests cannot insert the same occurrence twice.
export async function processDueRecurring(
  userId: string,
  baseCurrency: Currency,
  today: string = todayISO(),
): Promise<number> {
  const dueRules = await db
    .select()
    .from(recurringRules)
    .where(
      and(
        eq(recurringRules.userId, userId),
        eq(recurringRules.active, true),
        lte(recurringRules.nextRunOn, today),
      ),
    )

  let created = 0
  for (const rule of dueRules) {
    if (!isCurrency(rule.currency)) continue
    const currency: Currency = rule.currency

    let runOn = rule.nextRunOn
    while (runOn <= today) {
      const nextRunOn = addInterval(runOn, rule.frequency)
      const [advanced] = await db
        .update(recurringRules)
        .set({ nextRunOn })
        .where(and(eq(recurringRules.id, rule.id), eq(recurringRules.nextRunOn, runOn)))
        .returning({ id: recurringRules.id })
      if (!advanced) break

      await db.insert(transactions).values({
        id: crypto.randomUUID(),
        userId,
        amount: rule.amount,
        currency,
        amountBase: convertToBase(rule.amount, currency, baseCurrency),
        kind: rule.kind,
        description: rule.description,
        categoryId: rule.categoryId,
        occurredOn: runOn,
        source: 'recurring',
        recurringId: rule.id,
      })
      created++
      runOn = nextRunOn
    }
  }
  return created
}
