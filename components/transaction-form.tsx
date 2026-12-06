'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { createTransaction } from '@/app/actions/transactions'
import { Button } from '@/components/ui/button'
import { initialActionState } from '@/lib/action-state'
import { CURRENCIES } from '@/lib/money'
import { fieldLabelClass, inputClass, panelClass, sectionTitleClass } from '@/lib/ui-classes'

type CategoryOption = { id: string; name: string; type: 'EXPENSE' | 'INCOME' }
type Kind = CategoryOption['type']

type TransactionFormProps = {
  categories: CategoryOption[]
  baseCurrency: string
  defaultDate: string
}

export function TransactionForm({ categories, baseCurrency, defaultDate }: TransactionFormProps) {
  const [state, formAction, isPending] = useActionState(createTransaction, initialActionState)
  const [kind, setKind] = useState<Kind>('EXPENSE')
  const formRef = useRef<HTMLFormElement>(null)
  const kindCategories = categories.filter((category) => category.type === kind)

  useEffect(() => {
    if (state.success) setKind('EXPENSE')
  }, [state])

  return (
    <section aria-labelledby="transaction-form-heading" className={panelClass}>
      <h2 id="transaction-form-heading" className={sectionTitleClass}>
        New transaction
      </h2>
      <form ref={formRef} action={formAction} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={fieldLabelClass}>
          Type
          <select
            name="kind"
            value={kind}
            onChange={(event) => setKind(event.target.value as Kind)}
            className={inputClass}
          >
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </label>
        <label className={fieldLabelClass}>
          Date
          <input name="occurredOn" type="date" required defaultValue={defaultDate} className={inputClass} />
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
        <label className={`${fieldLabelClass} sm:col-span-2`}>
          Description
          <input name="description" required maxLength={200} className={inputClass} />
        </label>
        <label className={`${fieldLabelClass} sm:col-span-2`}>
          Category
          <select name="categoryId" defaultValue="" key={kind} className={inputClass}>
            <option value="">Uncategorized</option>
            {kindCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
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
            Transaction saved.
          </p>
        ) : null}
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving' : 'Add transaction'}
          </Button>
        </div>
      </form>
    </section>
  )
}
