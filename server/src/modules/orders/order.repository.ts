import type { DB } from '../../db/connection.js'
import type { ListOptions, NewOrder, Order, OrderStatus } from './order.types.js'

// database row type
interface OrderRow {
  id: number
  product_name: string
  quantity: number
  status: OrderStatus
  due_date: string
  created_at: string
  updated_at: string
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    productName: row.product_name,
    quantity: row.quantity,
    status: row.status,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export class OrderRepository {
  private readonly db: DB

  constructor(db: DB) {
    this.db = db
  }

  findAll({ status, page, pageSize }: ListOptions): { orders: Order[]; total: number } {
    const where = status ? 'WHERE status = @status' : ''
    const filter = status ? { status } : {}

    const { total } = this.db
      .prepare(`SELECT COUNT(*) AS total FROM production_orders ${where}`)
      .get(filter) as { total: number }

    const rows = this.db
      .prepare(
        `SELECT * FROM production_orders ${where}
         ORDER BY due_date ASC, id ASC
         LIMIT @limit OFFSET @offset`,
      )
      .all({ ...filter, limit: pageSize, offset: (page - 1) * pageSize }) as OrderRow[]

    return { orders: rows.map(toOrder), total }
  }

  findById(id: number): Order | undefined {
    const row = this.db.prepare('SELECT * FROM production_orders WHERE id = ?').get(id) as
      | OrderRow
      | undefined
    return row ? toOrder(row) : undefined
  }

  create(input: NewOrder, status: OrderStatus = 'Pending'): Order {
    const row = this.db
      .prepare(
        `INSERT INTO production_orders (product_name, quantity, status, due_date)
         VALUES (@productName, @quantity, @status, @dueDate)
         RETURNING *`,
      )
      .get({ ...input, status }) as OrderRow
    return toOrder(row)
  }

  updateStatus(id: number, status: OrderStatus): Order | undefined {
    const row = this.db
      .prepare(
        `UPDATE production_orders
         SET status = @status, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = @id
         RETURNING *`,
      )
      .get({ id, status }) as OrderRow | undefined
    return row ? toOrder(row) : undefined
  }

  count(): number {
    const { total } = this.db.prepare('SELECT COUNT(*) AS total FROM production_orders').get() as {
      total: number
    }
    return total
  }
}