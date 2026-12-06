'use client'

import { useActionState } from 'react'
import { createBudget } from '@/app/actions/budgets'
import { Button } from '@/components/ui/button'
import { initialActionState } from '@/lib/action-state'
import { fieldLabelClass, inputClass, panelClass, sectionTitleClass } from '@/lib/ui-classes'

type ExpenseCategory = { id: string; name: string }

export function BudgetForm({ categories, baseCurrency }: { categories: ExpenseCategory[]; baseCurrency: string }) {
  const [state, formAction, isPending] = useActionState(createBudget, initialActionState)

  return (
    <section aria-labelledby="budget-form-heading" className={panelClass}>
      <h2 id="budget-form-heading" className={sectionTitleClass}>
        Set a budget
      </h2>
      <form action={formAction} className="mt-4 flex flex-col gap-4">
        <label className={fieldLabelClass}>
          Scope
          <select name="categoryId" defaultValue="" className={inputClass}>
            <option value="">All expenses</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className={fieldLabelClass}>
          Period
          <select name="period" defaultValue="monthly" className={inputClass}>
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </select>
        </label>
        <label className={fieldLabelClass}>
          Limit ({baseCurrency})
          <input name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" required className={inputClass} />
        </label>
        {state.error ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p role="status" className="text-sm text-primary">
            Budget saved.
          </p>
        ) : null}
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving' : 'Save budget'}
        </Button>
      </form>
    </section>
  )
}
