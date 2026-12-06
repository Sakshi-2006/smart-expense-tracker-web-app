'use client'

import { useActionState, useEffect, useState, type ChangeEvent } from 'react'
import { importTransactions } from '@/app/actions/transactions'
import { Button } from '@/components/ui/button'
import { suggestCategoryName } from '@/lib/categorize'
import { initialActionState } from '@/lib/action-state'
import { formatDay } from '@/lib/format'
import { parseTransactionCsv, type ParsedRow } from '@/lib/csv'
import { CURRENCIES, formatMoney } from '@/lib/money'
import { fieldLabelClass, inputClass, panelClass, sectionTitleClass } from '@/lib/ui-classes'
import { cn } from '@/lib/utils'

type CategoryOption = { id: string; name: string; type: 'EXPENSE' | 'INCOME' }
type Draft = ParsedRow & { categoryId: string | null }

const PREVIEW_LIMIT = 200

export function CsvImporter({ categories, baseCurrency }: { categories: CategoryOption[]; baseCurrency: string }) {
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [skipped, setSkipped] = useState(0)
  const [parseError, setParseError] = useState<string | null>(null)
  const [state, formAction, isPending] = useActionState(importTransactions, initialActionState)

  useEffect(() => {
    if (state.success) {
      setDrafts([])
      setSkipped(0)
    }
  }, [state])

  function findCategoryId(description: string, kind: ParsedRow['kind']) {
    const suggestedName = suggestCategoryName(description, kind)
    return categories.find((category) => category.name === suggestedName && category.type === kind)?.id ?? null
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const result = parseTransactionCsv(await file.text())
    setParseError(result.error ?? null)
    setSkipped(result.skipped)
    setDrafts(
      result.rows.map((row) => ({ ...row, categoryId: findCategoryId(row.description, row.kind) })),
    )
  }

  function updateCategory(index: number, categoryId: string) {
    setDrafts((current) =>
      current.map((draft, position) => (position === index ? { ...draft, categoryId: categoryId || null } : draft)),
    )
  }

  const payload = JSON.stringify(
    drafts.map(({ occurredOn, description, amount, kind, categoryId }) => ({
      occurredOn,
      description,
      amount,
      kind,
      categoryId,
    })),
  )

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="csv-upload-heading" className={panelClass}>
        <h2 id="csv-upload-heading" className={sectionTitleClass}>
          Upload a bank statement
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use a CSV with date, description, and amount columns. Negative amounts are treated as expenses and positive
          amounts as income. Rows that already exist are skipped.
        </p>
        <label className={cn(fieldLabelClass, 'mt-4 max-w-sm')}>
          CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-card file:px-3 file:py-2 file:text-sm file:font-medium"
          />
        </label>
        {parseError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {parseError}
          </p>
        ) : null}
      </section>

      {drafts.length > 0 ? (
        <section aria-labelledby="csv-preview-heading" className={panelClass}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="csv-preview-heading" className={sectionTitleClass}>
              Review {drafts.length} rows
            </h2>
            <p className="text-xs text-muted-foreground">
              {skipped > 0 ? `${skipped} rows could not be read and will be skipped. ` : ''}
              {drafts.length > PREVIEW_LIMIT ? `Showing the first ${PREVIEW_LIMIT}.` : ''}
            </p>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {drafts.slice(0, PREVIEW_LIMIT).map((draft, index) => (
              <li key={index} className="grid gap-2 py-3 sm:grid-cols-[auto_1fr_auto_12rem] sm:items-center sm:gap-4">
                <time dateTime={draft.occurredOn} className="text-xs text-muted-foreground">
                  {formatDay(draft.occurredOn)}
                </time>
                <span className="truncate text-sm">{draft.description}</span>
                <span className="font-mono text-sm tabular-nums">
                  {draft.kind === 'EXPENSE' ? '−' : '+'}
                  {formatMoney(draft.amount, baseCurrency)}
                </span>
                <label className="sr-only" htmlFor={`category-${index}`}>
                  Category for {draft.description}
                </label>
                <select
                  id={`category-${index}`}
                  value={draft.categoryId ?? ''}
                  onChange={(event) => updateCategory(index, event.target.value)}
                  className={inputClass}
                >
                  <option value="">Uncategorized</option>
                  {categories
                    .filter((category) => category.type === draft.kind)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </select>
              </li>
            ))}
          </ul>

          <form action={formAction} className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <input type="hidden" name="rows" value={payload} />
            <label className={cn(fieldLabelClass, 'w-40')}>
              Currency
              <select name="currency" defaultValue={baseCurrency} className={inputClass}>
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Importing' : `Import ${drafts.length} transactions`}
            </Button>
          </form>
        </section>
      ) : null}

      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p role="status" className="text-sm text-primary">
          {state.message}
        </p>
      ) : null}
    </div>
  )
}
