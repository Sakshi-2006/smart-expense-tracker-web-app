import { AppShell } from '@/components/app-shell'
import { PageHeader } from '@/components/page-header'
import { RecurringForm } from '@/components/recurring-form'
import { RecurringList } from '@/components/recurring-list'
import { todayISO } from '@/lib/dates'
import { listCategories, listRecurringRules } from '@/lib/queries'
import { requireUser } from '@/lib/session'
import { panelClass, sectionTitleClass } from '@/lib/ui-classes'

export const metadata = { title: 'Recurring | Ledger' }

export default async function RecurringPage() {
  const user = await requireUser()
  const [categories, rules] = await Promise.all([listCategories(user.id), listRecurringRules(user.id)])
  const categoryNames = Object.fromEntries(categories.map((category) => [category.id, category.name]))

  return (
    <AppShell user={user}>
      <PageHeader
        title="Recurring"
        description="Bills and income that repeat. Each due occurrence is recorded as a transaction the next time you open the app."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <RecurringForm categories={categories} baseCurrency={user.baseCurrency} defaultDate={todayISO()} />
        </div>
        <section aria-labelledby="rules-heading" className={`${panelClass} lg:col-span-2`}>
          <h2 id="rules-heading" className={sectionTitleClass}>
            Scheduled items
          </h2>
          <div className="mt-2">
            <RecurringList rules={rules} categoryNames={categoryNames} />
          </div>
        </section>
      </div>
    </AppShell>
  )
}
