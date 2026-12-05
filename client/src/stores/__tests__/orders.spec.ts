import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useOrdersStore } from '../orders'
import * as api from '@/api/orders'
import { ApiError } from '@/api/http'
import type { Order } from '@/types/order'

// Replace the real API module with fakes, so no server is needed.
vi.mock('@/api/orders')

const order: Order = {
  id: 1,
  productName: 'Jasmine Pu Erh 50g Pack',
  quantity: 10,
  status: 'Pending',
  dueDate: '2099-12-31',
  createdAt: '',
  updatedAt: '',
  priority: { score: 10, level: 'Low' },
}

describe('orders store', () => {
  beforeEach(() => {
    setActivePinia(createPinia()) // fresh store for each test
    vi.resetAllMocks()
  })

  it('loads orders and paging info', async () => {
    vi.mocked(api.listOrders).mockResolvedValue({
      data: [order],
      meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
    })
    const store = useOrdersStore()

    await store.fetchOrders(1)

    expect(store.orders).toEqual([order])
    expect(store.meta.total).toBe(1)
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
  })

  it('keeps a readable error message when loading fails', async () => {
    vi.mocked(api.listOrders).mockRejectedValue(
      new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong'),
    )
    const store = useOrdersStore()

    await store.fetchOrders(1)

    expect(store.error).toBe('Something went wrong')
  })

  it('replaces the order in the list after a status change', async () => {
    const store = useOrdersStore()
    store.orders = [order]
    vi.mocked(api.updateOrderStatus).mockResolvedValue({ ...order, status: 'In Progress' })

    await store.changeStatus(1, 'In Progress')

    expect(store.orders[0]!.status).toBe('In Progress')
    expect(store.busyIds).toEqual([])
  })
})
