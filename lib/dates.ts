export const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
export const ISO_MONTH = /^\d{4}-\d{2}$/

export type Frequency = 'weekly' | 'monthly'

export function toISODay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function todayISO(): string {
  return toISODay(new Date())
}

export function currentMonth(): string {
  return todayISO().slice(0, 7)
}

export function normalizeMonth(value: string | undefined): string {
  return value && ISO_MONTH.test(value) ? value : currentMonth()
}

export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return toISODay(new Date(Date.UTC(year, monthNumber - 1 + delta, 1))).slice(0, 7)
}

export function monthRange(month: string): { start: string; end: string } {
  const [year, monthNumber] = month.split('-').map(Number)
  const start = new Date(Date.UTC(year, monthNumber - 1, 1))
  // Day 0 of the following month is the last day of this month.
  const end = new Date(Date.UTC(year, monthNumber, 0))
  return { start: toISODay(start), end: toISODay(end) }
}

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return toISODay(date)
}

// Weeks run Monday through Sunday.
export function weekRange(day: string): { start: string; end: string } {
  const date = new Date(`${day}T00:00:00Z`)
  const offsetFromMonday = (date.getUTCDay() + 6) % 7
  const start = addDays(day, -offsetFromMonday)
  return { start, end: addDays(start, 6) }
}

export function addInterval(day: string, frequency: Frequency): string {
  if (frequency === 'weekly') return addDays(day, 7)

  const [year, monthNumber, dayOfMonth] = day.split('-').map(Number)
  const firstOfNextMonth = new Date(Date.UTC(year, monthNumber, 1))
  const nextYear = firstOfNextMonth.getUTCFullYear()
  const nextMonth = firstOfNextMonth.getUTCMonth()
  const daysInNextMonth = new Date(Date.UTC(nextYear, nextMonth + 1, 0)).getUTCDate()
  return toISODay(new Date(Date.UTC(nextYear, nextMonth, Math.min(dayOfMonth, daysInNextMonth))))
}
