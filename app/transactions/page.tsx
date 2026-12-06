import { AppShell } from '@/components/app-shell'
import { CategoryManager } from '@/components/category-manager'
import { MonthSwitcher } from '@/components/month-switcher'
import { PageHeader } from '@/components/page-header'
import { TransactionForm } from '@/components/transaction-form'
import { TransactionList } from '@/components/transaction-list'
import { monthRange, normalizeMonth, todayISO } from '@/lib/dates'
import { listCategories, listTransactionsInRange } from '@/lib/queries'
import { requireUser } from '@/lib/session'
import { panelClass, sectionTitleClass } from '@/lib/ui-classes'

export const metadata = { title: 'Transactions | Ledger' }

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser()
  const month = normalizeMonth((await searchParams).month)
  const range = monthRange(month)
  const [categories, rows] = await Promise.all([
    listCategories(user.id),
    listTransactionsInRange(user.id, range.start, range.end),
  ])
  const categoryNames = Object.fromEntries(categories.map((category) => [category.id, category.name]))

  return (
    <AppShell user={user}>
      <PageHeader
        title="Transactions"
        description="Log income and expenses. Amounts in other currencies are converted to your base currency when saved."
      >
        <MonthSwitcher month={month} basePath="/transactions" />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <TransactionForm categories={categories} baseCurrency={user.baseCurrency} defaultDate={todayISO()} />
          <CategoryManager categories={categories} />
        </div>

        <section aria-labelledby="ledger-heading" className={`${panelClass} lg:col-span-2`}>
          <h2 id="ledger-heading" className={sectionTitleClass}>
            Ledger · {rows.length} {rows.length === 1 ? 'entry' : 'entries'}
          </h2>
          <div className="mt-2">
            <TransactionList rows={rows} categoryNames={categoryNames} baseCurrency={user.baseCurrency} />
          </div>
        </section>
      </div>
    </AppShell>
  )
}
