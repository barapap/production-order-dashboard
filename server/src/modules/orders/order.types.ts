// One list of statuses, used by validation, the database check and the UI.
export const ORDER_STATUSES = ['Pending', 'In Progress', 'Completed'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface Order {
  id: number
  productName: string
  quantity: number
  status: OrderStatus
  dueDate: string // 'YYYY-MM-DD'
  createdAt: string
  updatedAt: string
}

export interface NewOrder {
  productName: string
  quantity: number
  dueDate: string
}

export interface ListOptions {
  status?: OrderStatus
  page: number
  pageSize: number
}

export interface Page<T> {
  data: T[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}