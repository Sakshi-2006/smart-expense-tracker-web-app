import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { shiftMonth } from '@/lib/dates'
import { formatMonthTitle } from '@/lib/format'

export function MonthSwitcher({ month, basePath }: { month: string; basePath: string }) {
  const linkClass =
    'inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-accent'

  return (
    <nav aria-label="Choose month" className="flex items-center gap-2">
      <Link href={`${basePath}?month=${shiftMonth(month, -1)}`} aria-label="Previous month" className={linkClass}>
        <ChevronLeft className="size-4" aria-hidden />
      </Link>
      <span className="min-w-40 text-center text-sm font-medium" aria-live="polite">
        {formatMonthTitle(month)}
      </span>
      <Link href={`${basePath}?month=${shiftMonth(month, 1)}`} aria-label="Next month" className={linkClass}>
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </nav>
  )
}
