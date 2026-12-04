import type { DB } from './connection.js'
import { OrderRepository } from '../modules/orders/order.repository.js'
import type { OrderStatus } from '../modules/orders/order.types.js'

const PRODUCTS = [
  'Tie Guan Yin Oolong (250g Tin)',
  'Aged Pu-erh Tea Cake (357g)',
  'Longjing Dragon Well Green Tea (100g)',
  'Da Hong Pao Wuyi Rock Tea (150g)',
  'Jasmine Silver Needle White Tea (100g)',
  'Chrysanthemum & Goji Herbal Pack (50g)',
  'Yixing Zisha Clay Teapot (220ml)',
  'Gongfu Gaiwan Porcelain Set',
  'Bamboo Tea Tray & Drainage Box',
  'Gold Foil Tea Storage Pouch (100pcs)',
]
const STATUSES: OrderStatus[] = ['Pending', 'In Progress', 'Pending', 'Completed']
const NUMBER_OF_DEMOS: number =30

// 'YYYY-MM-DD' for today + n days
function dateFromToday(days: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// Inserts predictable "NUMBER_OF_DEMOS" orders (some overdue, some far away).
// SQL is in the Repository
export function insertSampleOrders(db: DB, { onlyIfEmpty = false } = {}): number {
  const repo = new OrderRepository(db)
  if (onlyIfEmpty && repo.count() > 0) return 0

  const insertAll = db.transaction(() => {
    for (let i = 0; i < NUMBER_OF_DEMOS; i++) {
      repo.create(
        {
          productName: PRODUCTS[i % PRODUCTS.length],
          quantity: ((i * 137) % 1200) + 10,
          dueDate: dateFromToday((i * 7) % 50 - 5),
        },
        STATUSES[i % STATUSES.length],
      )
    }
  })
  insertAll()
  return NUMBER_OF_DEMOS
}
