import { AppShell } from '@/components/app-shell'
import { CsvImporter } from '@/components/csv-importer'
import { PageHeader } from '@/components/page-header'
import { listCategories } from '@/lib/queries'
import { requireUser } from '@/lib/session'

export const metadata = { title: 'Import CSV | Ledger' }

export default async function ImportPage() {
  const user = await requireUser()
  const categories = await listCategories(user.id)

  return (
    <AppShell user={user}>
      <PageHeader
        title="Import CSV"
        description="Bring in bank statement rows in bulk. Categories are suggested from each description; you can change any of them before importing."
      />
      <CsvImporter
        categories={categories.map((category) => ({ id: category.id, name: category.name, type: category.type }))}
        baseCurrency={user.baseCurrency}
      />
    </AppShell>
  )
}
