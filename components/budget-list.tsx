import { Button } from '@/components/ui/button'
import { deleteBudget } from '@/app/actions/budgets'
import type { BudgetStatus } from '@/lib/queries'
import { formatMoney } from '@/lib/money'
import { amountClass } from '@/lib/ui-classes'
import { cn } from '@/lib/utils'

const PERIOD_LABEL: Record<BudgetStatus['period'], string> = {
  weekly: 'This week',
  monthly: 'This month',
}

export function BudgetList({ items, removable = false }: { items: BudgetStatus[]; removable?: boolean }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No budgets yet.</p>
  }

  return (
    <ul className="flex flex-col gap-5">
      {items.map((item) => {
        const percent = Math.round(Math.min(item.ratio, 1) * 100)
        const tone = item.ratio > 1 ? 'bg-destructive' : item.ratio >= 0.8 ? 'bg-warning' : 'bg-primary'
        return (
          <li key={item.id} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
              <span className="font-medium">
                {item.label}
                <span className="font-normal text-muted-foreground"> · {PERIOD_LABEL[item.period]}</span>
              </span>
              <span className={cn('text-muted-foreground', amountClass)}>
                {formatMoney(item.spent, item.currency)} of {formatMoney(item.limit, item.currency)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${item.label} budget used`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className={cn('h-full rounded-full', tone)} style={{ width: `${percent}%` }} />
            </div>
            {item.ratio > 1 ? (
              <p className="text-xs text-destructive">
                Over budget by {formatMoney(item.spent - item.limit, item.currency)}
              </p>
            ) : null}
            {removable ? (
              <form action={deleteBudget.bind(null, item.id)} className="self-end">
                <Button type="submit" variant="ghost" size="sm" aria-label={`Remove ${item.label} budget`}>
                  Remove
                </Button>
              </form>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
