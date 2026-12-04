import { AppError } from '../../errors.js'
import type { OrderRepository } from './order.repository.js'
import type { ListOptions, NewOrder, Order, OrderStatus, Page } from './order.types.js'
import { computePriority, type Priority } from './priority.js'

export type OrderWithPriority = Order & { priority: Priority }

// Which status changes are allowed.
const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ['In Progress'],
  'In Progress': ['Pending', 'Completed'],
  Completed: [],
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to)
}

export class OrderService {
  private readonly repo: OrderRepository
  private readonly now: () => Date

  // "now" is passed in so tests later use dynamic datetime.
  constructor(repo: OrderRepository, now: () => Date = () => new Date()) {
    this.repo = repo
    this.now = now
  }

  list(options: ListOptions): Page<OrderWithPriority> {
    const { orders, total } = this.repo.findAll(options)
    return {
      data: orders.map((order) => this.withPriority(order)),
      meta: {
        page: options.page,
        pageSize: options.pageSize,
        total,
        totalPages: Math.ceil(total / options.pageSize),
      },
    }
  }

  create(input: NewOrder): OrderWithPriority {
    return this.withPriority(this.repo.create(input))
  }

  changeStatus(id: number, status: OrderStatus): OrderWithPriority {
    const order = this.repo.findById(id)
    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${id} was not found`)
    }
    if (order.status === status) {
      return this.withPriority(order) // nothing to change
    }
    if (!canTransition(order.status, status)) {
      throw new AppError(
        409,
        'INVALID_STATUS_TRANSITION',
        `Cannot change status from "${order.status}" to "${status}"`,
      )
    }
    const updated = this.repo.updateStatus(id, status)
    if (!updated) {
      throw new AppError(404, 'ORDER_NOT_FOUND', `Order ${id} was not found`)
    }
    return this.withPriority(updated)
  }

  private withPriority(order: Order): OrderWithPriority {
    return { ...order, priority: computePriority(order, this.now()) }
  }
}