import { amountClass, eyebrowClass, panelClass } from '@/lib/ui-classes'
import { formatMoney } from '@/lib/money'
import { cn } from '@/lib/utils'

type SummaryCardsProps = {
  currency: string
  income: number
  expense: number
  net: number
}

export function SummaryCards({ currency, income, expense, net }: SummaryCardsProps) {
  const items = [
    { label: 'Income', value: income, tone: 'text-primary' },
    { label: 'Expenses', value: expense, tone: 'text-destructive' },
    { label: 'Net', value: net, tone: net >= 0 ? 'text-primary' : 'text-destructive' },
  ]

  return (
    <section aria-label="Month summary" className="mb-6 grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className={panelClass}>
          <p className={eyebrowClass}>{item.label}</p>
          <p className={cn('mt-2 text-2xl font-semibold', amountClass, item.tone)}>
            {formatMoney(item.value, currency)}
          </p>
        </div>
      ))}
    </section>
  )
}
