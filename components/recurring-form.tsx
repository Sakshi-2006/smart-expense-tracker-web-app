'use client'

import { useActionState } from 'react'
import { createRecurringRule } from '@/app/actions/recurring'
import { Button } from '@/components/ui/button'
import { initialActionState } from '@/lib/action-state'
import { CURRENCIES } from '@/lib/money'
import { fieldLabelClass, inputClass, panelClass, sectionTitleClass } from '@/lib/ui-classes'

type CategoryOption = { id: string; name: string; type: 'EXPENSE' | 'INCOME' }

type RecurringFormProps = {
  categories: CategoryOption[]
  baseCurrency: string
  defaultDate: string
}

export function RecurringForm({ categories, baseCurrency, defaultDate }: RecurringFormProps) {
  const [state, formAction, isPending] = useActionState(createRecurringRule, initialActionState)

  return (
    <section aria-labelledby="recurring-form-heading" className={panelClass}>
      <h2 id="recurring-form-heading" className={sectionTitleClass}>
        Add a recurring item
      </h2>
      <form action={formAction} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={`${fieldLabelClass} sm:col-span-2`}>
          Description
          <input name="description" required maxLength={200} className={inputClass} />
        </label>
        <label className={fieldLabelClass}>
          Amount
          <input name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" required className={inputClass} />
        </label>
        <label className={fieldLabelClass}>
          Currency
          <select name="currency" defaultValue={baseCurrency} className={inputClass}>
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
        <label className={fieldLabelClass}>
          Type
          <select name="kind" defaultValue="EXPENSE" className={inputClass}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </label>
        <label className={fieldLabelClass}>
          Frequency
          <select name="frequency" defaultValue="monthly" className={inputClass}>
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </select>
        </label>
        <label className={fieldLabelClass}>
          First date
          <input name="startOn" type="date" required defaultValue={defaultDate} className={inputClass} />
        </label>
        <label className={`${fieldLabelClass} sm:col-span-2`}>
          Category
          <select name="categoryId" defaultValue="" className={inputClass}>
            <option value="">Uncategorized</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name} ({category.type === 'INCOME' ? 'income' : 'expense'})
              </option>
            ))}
          </select>
        </label>
        {state.error ? (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p role="status" className="text-sm text-primary sm:col-span-2">
            Recurring item saved. Due occurrences appear as transactions automatically.
          </p>
        ) : null}
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving' : 'Add recurring item'}
          </Button>
        </div>
      </form>
    </section>
  )
}
