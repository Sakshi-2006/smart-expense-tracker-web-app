'use client'

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMonthLabel } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import { panelClass, sectionTitleClass } from '@/lib/ui-classes'

type CashflowPoint = { month: string; income: number; expense: number }

const compactNumber = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export function CashflowChart({ data, currency }: { data: CashflowPoint[]; currency: string }) {
  const chartData = data.map((point) => ({ ...point, label: formatMonthLabel(point.month) }))
  const tick = { fill: 'var(--muted-foreground)', fontSize: 12 }

  return (
    <section aria-labelledby="cashflow-heading" className={panelClass}>
      <h2 id="cashflow-heading" className={sectionTitleClass}>
        Cash flow, last six months
      </h2>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={tick} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={tick}
              tickFormatter={(value) => compactNumber.format(Number(value))}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)' }}
              formatter={(value, name) => [formatMoney(Number(value), currency), String(name)]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="income" name="Income" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Expenses" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">
        Monthly income and expense totals for the last six months are listed in the table of transactions below.
      </p>
    </section>
  )
}
