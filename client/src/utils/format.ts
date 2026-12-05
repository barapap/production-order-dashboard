// e.g.: 7 -> 'PO-00007'
export function formatOrderId(id: number): string {
  return `PO-${String(id).padStart(5, '0')}`
}

// '2026-12-05' -> '5 Dec 2026'.
export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC', // Pinned to UTC
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

// Today as 'YYYY-MM-DD' in the user's own timezone (for the date picker's min).
export function todayIso(): string {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
