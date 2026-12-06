import { deleteTransaction } from '@/app/actions/transactions'
import { Button } from '@/components/ui/button'
import { formatDay } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import type { TransactionRow } from '@/lib/queries'
import { amountClass } from '@/lib/ui-classes'
import { cn } from '@/lib/utils'

const SOURCE_LABEL: Record<TransactionRow['source'], string | null> = {
  manual: null,
  csv: 'Imported',
  recurring: 'Recurring',
}

type TransactionListProps = {
  rows: TransactionRow[]
  categoryNames: Record<string, string>
  baseCurrency: string
}

export function TransactionList({ rows, categoryNames, baseCurrency }: TransactionListProps) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing recorded for this month yet.</p>
  }

  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => {
        const categoryName = row.categoryId ? (categoryNames[row.categoryId] ?? 'Deleted category') : 'Uncategorized'
        const source = SOURCE_LABEL[row.source]
        const isExpense = row.kind === 'EXPENSE'
        const description = row.description ?? 'No description'
        return (
          <li key={row.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{description}</p>
              <p className="text-xs text-muted-foreground">
                <time dateTime={row.occurredOn}>{formatDay(row.occurredOn)}</time> · {categoryName}
                {source ? ` · ${source}` : null}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="text-right">
                <p className={cn('text-sm', amountClass, isExpense ? 'text-foreground' : 'text-primary')}>
                  <span aria-label={isExpense ? 'expense' : 'income'}>{isExpense ? '−' : '+'}</span>
                  {formatMoney(row.amount, row.currency)}
                </p>
                {row.currency !== baseCurrency ? (
                  <p className={cn('text-xs text-muted-foreground', amountClass)}>
                    ≈ {formatMoney(row.amountBase, baseCurrency)}
                  </p>
                ) : null}
              </div>
              <form action={deleteTransaction.bind(null, row.id)}>
                <Button type="submit" variant="ghost" size="sm" aria-label={`Delete ${description}`}>
                  Delete
                </Button>
              </form>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
