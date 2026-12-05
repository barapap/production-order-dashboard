// Same shapes as the res from API
export const ORDER_STATUSES = ['Pending', 'In Progress', 'Completed'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type PriorityLevel = 'High' | 'Medium' | 'Low'

export interface Order {
  id: number
  productName: string
  quantity: number
  status: OrderStatus
  dueDate: string // 'YYYY-MM-DD'
  createdAt: string
  updatedAt: string
  priority: { score: number; level: PriorityLevel }
}

export interface NewOrder {
  productName: string
  quantity: number
  dueDate: string
}

export interface PageMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface OrderPage {
  data: Order[]
  meta: PageMeta
}
