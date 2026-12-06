'use client'

import { useActionState } from 'react'
import { createCategory, deleteCategory } from '@/app/actions/categories'
import { Button } from '@/components/ui/button'
import { initialActionState } from '@/lib/action-state'
import { inputClass, panelClass, sectionTitleClass } from '@/lib/ui-classes'

type Category = { id: string; name: string; type: 'EXPENSE' | 'INCOME' }

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [state, formAction, isPending] = useActionState(createCategory, initialActionState)

  return (
    <section aria-labelledby="category-manager-heading" className={panelClass}>
      <h2 id="category-manager-heading" className={sectionTitleClass}>
        Categories
      </h2>
      <form action={formAction} className="mt-4 flex flex-wrap gap-2">
        <input
          name="name"
          required
          maxLength={60}
          placeholder="New category"
          aria-label="Category name"
          className={`${inputClass} min-w-0 flex-1`}
        />
        <select name="type" aria-label="Category type" defaultValue="EXPENSE" className={`${inputClass} w-auto`}>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>
        <Button type="submit" variant="outline" disabled={isPending}>
          Add
        </Button>
      </form>
      {state.error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <ul className="mt-4 divide-y divide-border">
        {categories.map((category) => (
          <li key={category.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span>
              {category.name}
              <span className="ml-2 text-xs text-muted-foreground">
                {category.type === 'INCOME' ? 'Income' : 'Expense'}
              </span>
            </span>
            <form action={deleteCategory.bind(null, category.id)}>
              <Button type="submit" variant="ghost" size="sm" aria-label={`Delete ${category.name}`}>
                Delete
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  )
}
