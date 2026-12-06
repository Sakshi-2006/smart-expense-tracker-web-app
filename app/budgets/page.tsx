import { AppShell } from '@/components/app-shell'
import { BudgetForm } from '@/components/budget-form'
import { BudgetList } from '@/components/budget-list'
import { PageHeader } from '@/components/page-header'
import { getBudgetStatuses, listCategories } from '@/lib/queries'
import { requireUser } from '@/lib/session'
import { panelClass, sectionTitleClass } from '@/lib/ui-classes'

export const metadata = { title: 'Budgets | Ledger' }

export default async function BudgetsPage() {
  const user = await requireUser()
  const categories = await listCategories(user.id)
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]))
  const budgetStatuses = await getBudgetStatuses(user.id, categoryNames)
  const expenseCategories = categories.filter((category) => category.type === 'EXPENSE')

  return (
    <AppShell user={user}>
      <PageHeader
        title="Budgets"
        description="Limits apply to the current calendar month or the current Monday-to-Sunday week. Turn amber at 80 percent and red when exceeded."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <BudgetForm categories={expenseCategories} baseCurrency={user.baseCurrency} />
        </div>
        <section aria-labelledby="budget-list-heading" className={`${panelClass} lg:col-span-2`}>
          <h2 id="budget-list-heading" className={sectionTitleClass}>
            Progress
          </h2>
          <div className="mt-4">
            <BudgetList items={budgetStatuses} removable />
          </div>
        </section>
      </div>
    </AppShell>
  )
}
