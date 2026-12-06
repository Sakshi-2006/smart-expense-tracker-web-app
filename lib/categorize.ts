import type { TransactionKind } from '@/lib/db/schema'

export const DEFAULT_CATEGORIES: { name: string; type: TransactionKind }[] = [
  { name: 'Food', type: 'EXPENSE' },
  { name: 'Transport', type: 'EXPENSE' },
  { name: 'Shopping', type: 'EXPENSE' },
  { name: 'Bills', type: 'EXPENSE' },
  { name: 'Entertainment', type: 'EXPENSE' },
  { name: 'Health', type: 'EXPENSE' },
  { name: 'Other', type: 'EXPENSE' },
  { name: 'Salary', type: 'INCOME' },
  { name: 'Other income', type: 'INCOME' },
]

const KEYWORD_RULES: { category: string; pattern: RegExp }[] = [
  { category: 'Food', pattern: /\b(swiggy|zomato|restaurant|cafe|grocery|starbucks|mcdonald)/i },
  { category: 'Transport', pattern: /\b(uber|ola|metro|fuel|petrol|shell|parking)\b/i },
  { category: 'Shopping', pattern: /\b(amazon|flipkart|myntra|ikea)\b/i },
  { category: 'Bills', pattern: /\b(electricity|broadband|internet|recharge|water bill|rent)\b/i },
  { category: 'Entertainment', pattern: /\b(netflix|spotify|cinema|steam)\b/i },
  { category: 'Health', pattern: /\b(pharmacy|clinic|hospital|gym)\b/i },
  { category: 'Salary', pattern: /\b(salary|payroll)\b/i },
]

// Suggests a category by name; callers map the name to the user's category of the same type.
export function suggestCategoryName(description: string, kind: TransactionKind): string {
  const match = KEYWORD_RULES.find((rule) => rule.pattern.test(description))
  if (match) return match.category
  return kind === 'INCOME' ? 'Other income' : 'Other'
}
