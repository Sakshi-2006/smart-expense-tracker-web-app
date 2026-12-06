'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatMoney } from '@/lib/money'
import { panelClass, sectionTitleClass } from '@/lib/ui-classes'

type CategorySlice = { name: string; total: number }

const SLICE_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function CategoryBreakdown({ data, currency }: { data: CategorySlice[]; currency: string }) {
  return (
    <section aria-labelledby="category-heading" className={panelClass}>
      <h2 id="category-heading" className={sectionTitleClass}>
        Spending by category
      </h2>
      {data.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No expenses recorded this month.</p>
      ) : (
        <>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="total"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="92%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((slice, index) => (
                    <Cell key={slice.name} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(Number(value), currency)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {data.map((slice, index) => (
              <li key={slice.name} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: SLICE_COLORS[index % SLICE_COLORS.length] }}
                  />
                  <span className="truncate">{slice.name}</span>
                </span>
                <span className="shrink-0 font-mono tabular-nums">{formatMoney(slice.total, currency)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
