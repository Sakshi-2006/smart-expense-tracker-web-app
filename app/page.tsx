import Link from 'next/link'
import { AppShell } from '@/components/app-shell'
import { BudgetList } from '@/components/budget-list'
import { CashflowChart } from '@/components/cashflow-chart'
import { CategoryBreakdown } from '@/components/category-breakdown'
import { MonthSwitcher } from '@/components/month-switcher'
import { PageHeader } from '@/components/page-header'
import { SummaryCards } from '@/components/summary-cards'
import { TransactionList } from '@/components/transaction-list'
import { normalizeMonth } from '@/lib/dates'
import { getDashboardData } from '@/lib/queries'
import { requireUser } from '@/lib/session'
import { panelClass, sectionTitleClass } from '@/lib/ui-classes'

export const metadata = { title: 'Overview | Ledger' }

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser()
  const month = normalizeMonth((await searchParams).month)
  const data = await getDashboardData(user.id, month)
  const categoryNames = Object.fromEntries(data.categories.map((category) => [category.id, category.name]))

  return (
    <AppShell user={user}>
      <PageHeader title="Overview" description="Income, spending, and budget health for the selected month.">
        <MonthSwitcher month={month} basePath="/" />
      </PageHeader>

      <SummaryCards currency={user.baseCurrency} income={data.income} expense={data.expense} net={data.net} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CashflowChart data={data.cashflow} currency={user.baseCurrency} />
        </div>
        <CategoryBreakdown data={data.byCategory} currency={user.baseCurrency} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="budgets-heading" className={panelClass}>
          <h2 id="budgets-heading" className={sectionTitleClass}>
            Budgets
          </h2>
          <div className="mt-4">
            <BudgetList items={data.budgetStatuses} />
          </div>
        </section>

        <section aria-labelledby="recent-heading" className={panelClass}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="recent-heading" className={sectionTitleClass}>
              Recent this month
            </h2>
            <Link href={`/transactions?month=${month}`} className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-2">
            <TransactionList
              rows={data.monthRows.slice(0, 8)}
              categoryNames={categoryNames}
              baseCurrency={user.baseCurrency}
            />
          </div>
        </section>
      </div>
    </AppShell>
  )
}
