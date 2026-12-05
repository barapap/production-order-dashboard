import { describe, expect, it } from 'vitest'
import { computePriority, daysUntil } from '../src/modules/orders/priority.js'

// Pure unit tests: no database, no HTTP. A fixed "today" keeps the test output predictable.
const TODAY = new Date('2026-12-02T09:00:00Z')

describe('daysUntil', () => {
  it('counts whole days and goes negative when overdue', () => {
    expect(daysUntil('2026-12-02', TODAY)).toBe(0)
    expect(daysUntil('2026-12-12', TODAY)).toBe(10)
    expect(daysUntil('2026-11-30', TODAY)).toBe(-2)
  })
})

describe('computePriority', () => {
  it('ranks a large order due tomorrow as High', () => {
    const p = computePriority({ quantity: 800, dueDate: '2026-12-03', status: 'Pending' }, TODAY)
    expect(p.level).toBe('High')
    expect(p.score).toBeGreaterThanOrEqual(70)
  })

  it('ranks a small order due in 2 months as Low', () => {
    const p = computePriority({ quantity: 20, dueDate: '2027-02-01', status: 'Pending' }, TODAY)
    expect(p.level).toBe('Low')
  })

  it('gives overdue orders full urgency', () => {
    const p = computePriority({ quantity: 1, dueDate: '2026-11-20', status: 'In Progress' }, TODAY)
    expect(p.score).toBe(70) // 0.7 * 1 (urgency) + 0.3 * ~0 (size)
  })

  it('gives completed orders a score of 0', () => {
    const p = computePriority({ quantity: 5000, dueDate: '2026-12-02', status: 'Completed' }, TODAY)
    expect(p).toEqual({ score: 0, level: 'Low' })
  })
})