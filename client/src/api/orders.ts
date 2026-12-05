import { request } from './http'
import type { NewOrder, Order, OrderPage, OrderStatus } from '@/types/order'

// orders endpoint

export interface ListParams {
  status?: OrderStatus
  page: number
  pageSize: number
}

export function listOrders({ status, page, pageSize }: ListParams): Promise<OrderPage> {
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (status) query.set('status', status)
  return request<OrderPage>(`/orders?${query}`)
}

export async function createOrder(input: NewOrder): Promise<Order> {
  const res = await request<{ data: Order }>('/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return res.data
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const res = await request<{ data: Order }>(`/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  return res.data
}
