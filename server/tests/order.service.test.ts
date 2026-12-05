import { beforeEach, describe, expect, it } from 'vitest'
import { openDatabase } from '../src/db/connection.js'
import { AppError } from '../src/errors.js'
import { OrderRepository } from '../src/modules/orders/order.repository.js'
import { canTransition, OrderService } from '../src/modules/orders/order.service.js'

describe('canTransition (status rules)', () => {
  it('allows the normal flow', () => {
    expect(canTransition('Pending', 'In Progress')).toBe(true)
    expect(canTransition('In Progress', 'Pending')).toBe(true)
    expect(canTransition('In Progress', 'Completed')).toBe(true)
  })

  it('blocks skipping steps and reopening completed orders', () => {
    expect(canTransition('Pending', 'Completed')).toBe(false)
    expect(canTransition('Completed', 'Pending')).toBe(false)
    expect(canTransition('Completed', 'In Progress')).toBe(false)
  })
})

describe('OrderService', () => {
  let service: OrderService

  beforeEach(() => {
    // Fresh in-memory db for every test
    const db = openDatabase(':memory:')
    service = new OrderService(new OrderRepository(db), () => new Date('2026-12-02T00:00:00Z'))
  })

  it('creates an order as Pending and adds a priority score', () => {
    const order = service.create({ productName: 'Gear Set G7', quantity: 500, dueDate: '2026-12-05' })
    expect(order).toMatchObject({ id: 1, productName: 'Gear Set G7', quantity: 500, status: 'Pending' })
    expect(order.priority.level).toBe('High')
  })

  it('throws a 409 AppError for a blocked status change', () => {
    const order = service.create({ productName: 'Gear Set G7', quantity: 5, dueDate: '2026-12-05' })
    expect(() => service.changeStatus(order.id, 'Completed')).toThrow(AppError)
    try {
      service.changeStatus(order.id, 'Completed')
    } catch (err) {
      expect((err as AppError).status).toBe(409)
    }
  })

  it('throws a 404 AppError for an unknown order', () => {
    expect(() => service.changeStatus(999, 'In Progress')).toThrow(/was not found/)
  })
})