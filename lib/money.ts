export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'] as const
export type Currency = (typeof CURRENCIES)[number]

export function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value)
}

// Approximate static reference rates into INR. Replace with a live rates source before using
// converted totals for accounting.
const RATE_TO_INR: Record<Currency, number> = {
  INR: 1,
  USD: 83.5,
  EUR: 90.5,
  GBP: 105.8,
  AED: 22.7,
  SGD: 62,
}

export function convertToBase(amount: number, currency: Currency, base: Currency): number {
  const converted = (amount * RATE_TO_INR[currency]) / RATE_TO_INR[base]
  return Math.round(converted * 100) / 100
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}
