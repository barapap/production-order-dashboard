import type { Order } from './order.types.js'

// A basic manual priority score calculation
// enhancement: trained model may replace this formula later

export type PriorityLevel = 'High' | 'Medium' | 'Low'

export interface Priority {
  score: number
  level: PriorityLevel
}

const URGENCY_WINDOW_DAYS = 30 // 30+ days = no urgency
const LARGE_ORDER_QTY = 1000 // 1000+ units = large order
const URGENCY_WEIGHT = 0.7 // proportion for time
const SIZE_WEIGHT = 0.3 // proportion for per order qty
const DAY_MS = 24 * 60 * 60 * 1000

// (-)daysUntil = overdue.
export function daysUntil(dueDate: string, today: Date): number {
  const due = Date.parse(`${dueDate}T00:00:00Z`)
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  return Math.round((due - start) / DAY_MS) // convert ms to days
}

export function computePriority(
  order: Pick<Order, 'quantity' | 'dueDate' | 'status'>,
  today: Date = new Date(),
): Priority {
  if (order.status === 'Completed') {
    return { score: 0, level: 'Low' }
  }

  const days = daysUntil(order.dueDate, today)
  const urgency = days <= 0 ? 1 : Math.max(0, 1 - days / URGENCY_WINDOW_DAYS)
  const size = Math.min(order.quantity / LARGE_ORDER_QTY, 1)

  const score = Math.round(100 * (URGENCY_WEIGHT * urgency + SIZE_WEIGHT * size))
  const level: PriorityLevel = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low'
  return { score, level }
}