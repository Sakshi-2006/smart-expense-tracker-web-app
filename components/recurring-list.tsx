import { deleteRecurringRule, toggleRecurringRule } from '@/app/actions/recurring'
import { Button } from '@/components/ui/button'
import { formatDay } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import type { RecurringRow } from '@/lib/queries'
import { amountClass } from '@/lib/ui-classes'
import { cn } from '@/lib/utils'

const FREQUENCY_LABEL: Record<RecurringRow['frequency'], string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
}

export function RecurringList({ rules, categoryNames }: { rules: RecurringRow[]; categoryNames: Record<string, string> }) {
  if (rules.length === 0) {
    return <p className="text-sm text-muted-foreground">No recurring items yet.</p>
  }

  return (
    <ul className="divide-y divide-border">
      {rules.map((rule) => {
        const categoryName = rule.categoryId ? (categoryNames[rule.categoryId] ?? 'Deleted category') : 'Uncategorized'
        return (
          <li key={rule.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {rule.description}
                {!rule.active ? <span className="ml-2 text-xs font-normal text-muted-foreground">Paused</span> : null}
              </p>
              <p className="text-xs text-muted-foreground">
                {FREQUENCY_LABEL[rule.frequency]} · {categoryName} · Next{' '}
                <time dateTime={rule.nextRunOn}>{formatDay(rule.nextRunOn)}</time>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className={cn('text-sm', amountClass, rule.kind === 'EXPENSE' ? 'text-foreground' : 'text-primary')}>
                {rule.kind === 'EXPENSE' ? '−' : '+'}
                {formatMoney(rule.amount, rule.currency)}
              </p>
              <form action={toggleRecurringRule.bind(null, rule.id, !rule.active)}>
                <Button type="submit" variant="outline" size="sm">
                  {rule.active ? 'Pause' : 'Resume'}
                </Button>
              </form>
              <form action={deleteRecurringRule.bind(null, rule.id)}>
                <Button type="submit" variant="ghost" size="sm" aria-label={`Delete ${rule.description}`}>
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
