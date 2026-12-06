import { and, asc, desc, eq, gte, lte } from 'drizzle-orm'
import { db } from '@/lib/db'
import { budgets, categories, recurringRules, transactions } from '@/lib/db/schema'
import { currentMonth, monthRange, shiftMonth, todayISO, weekRange } from '@/lib/dates'
import { roundMoney } from '@/lib/money'

export type TransactionRow = typeof transactions.$inferSelect
export type CategoryRow = typeof categories.$inferSelect
export type BudgetRow = typeof budgets.$inferSelect
export type RecurringRow = typeof recurringRules.$inferSelect

export type BudgetStatus = {
  id: string
  label: string
  period: BudgetRow['period']
  limit: number
  spent: number
  ratio: number
  currency: string
}

export async function listCategories(userId: string): Promise<CategoryRow[]> {
  return db
    .select()
    .from(categories)
    .where(eq(categories.userId, userId))
    .orderBy(asc(categories.name))
}

export async function listTransactionsInRange(
  userId: string,
  start: string,
  end: string,
): Promise<TransactionRow[]> {
  return db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        gte(transactions.occurredOn, start),
        lte(transactions.occurredOn, end),
      ),
    )
    .orderBy(desc(transactions.occurredOn), desc(transactions.createdAt))
}

export async function listBudgets(userId: string): Promise<BudgetRow[]> {
  return db.select().from(budgets).where(eq(budgets.userId, userId)).orderBy(asc(budgets.createdAt))
}

export async function listRecurringRules(userId: string): Promise<RecurringRow[]> {
  return db
    .select()
    .from(recurringRules)
    .where(eq(recurringRules.userId, userId))
    .orderBy(asc(recurringRules.nextRunOn))
}

function sumBase(rows: TransactionRow[]): number {
  return roundMoney(rows.reduce((total, row) => total + row.amountBase, 0))
}

function isExpense(row: TransactionRow) {
  return row.kind === 'EXPENSE'
}

function isIncome(row: TransactionRow) {
  return row.kind === 'INCOME'
}

export async function getBudgetStatuses(
  userId: string,
  categoryNames: Map<string, string>,
): Promise<BudgetStatus[]> {
  const today = todayISO()
  const monthWindow = monthRange(currentMonth())
  const weekWindow = weekRange(today)
  const earliest = monthWindow.start < weekWindow.start ? monthWindow.start : weekWindow.start

  const [budgetRows, spendRows] = await Promise.all([
    listBudgets(userId),
    listTransactionsInRange(userId, earliest, today),
  ])

  return budgetRows.map((budget) => {
    const window = budget.period === 'weekly' ? weekWindow : monthWindow
    const spent = sumBase(
      spendRows.filter(
        (row) =>
          isExpense(row) &&
          row.occurredOn >= window.start &&
          row.occurredOn <= window.end &&
          (!budget.categoryId || row.categoryId === budget.categoryId),
      ),
    )
    return {
      id: budget.id,
      label: budget.categoryId
        ? (categoryNames.get(budget.categoryId) ?? 'Deleted category')
        : 'All expenses',
      period: budget.period,
      limit: budget.amount,
      spent,
      ratio: budget.amount > 0 ? spent / budget.amount : 0,
      currency: budget.currency,
    }
  })
}

export async function getDashboardData(userId: string, month: string) {
  const range = monthRange(month)
  const trendStart = monthRange(shiftMonth(month, -5)).start

  const [categoryRows, trendRows] = await Promise.all([
    listCategories(userId),
    listTransactionsInRange(userId, trendStart, range.end),
  ])
  const categoryNames = new Map(categoryRows.map((category) => [category.id, category.name]))

  const monthRows = trendRows.filter((row) => row.occurredOn >= range.start && row.occurredOn <= range.end)
  const monthExpenses = monthRows.filter(isExpense)

  const totalsByCategory = new Map<string, number>()
  for (const row of monthExpenses) {
    const key = row.categoryId ?? ''
    totalsByCategory.set(key, (totalsByCategory.get(key) ?? 0) + row.amountBase)
  }
  const byCategory = [...totalsByCategory.entries()]
    .map(([categoryId, total]) => ({
      name: categoryNames.get(categoryId) ?? 'Uncategorized',
      total: roundMoney(total),
    }))
    .sort((a, b) => b.total - a.total)

  const income = sumBase(monthRows.filter(isIncome))
  const expense = sumBase(monthExpenses)

  const cashflow = Array.from({ length: 6 }, (_, index) => shiftMonth(month, index - 5)).map((period) => {
    const rows = trendRows.filter((row) => row.occurredOn.startsWith(period))
    return {
      month: period,
      income: sumBase(rows.filter(isIncome)),
      expense: sumBase(rows.filter(isExpense)),
    }
  })

  const budgetStatuses = await getBudgetStatuses(userId, categoryNames)

  return {
    categories: categoryRows,
    monthRows,
    income,
    expense,
    net: roundMoney(income - expense),
    byCategory,
    cashflow,
    budgetStatuses,
  }
}
