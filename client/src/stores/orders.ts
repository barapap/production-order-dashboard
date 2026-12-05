import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as api from '@/api/orders'
import { ApiError } from '@/api/http'
import type { NewOrder, Order, OrderStatus, PageMeta } from '@/types/order'
import { formatOrderId } from '@/utils/format'

// Pinia in Vue is Redux in React
// Components read state from here and call these actions

const PAGE_SIZE = 10

export const useOrdersStore = defineStore('orders', () => {
  // ---- state ----
  const orders = ref<Order[]>([])
  const meta = ref<PageMeta>({ page: 1, pageSize: PAGE_SIZE, total: 0, totalPages: 0 })
  const statusFilter = ref<OrderStatus | ''>('') // '' = all statuses
  const loading = ref(false)
  const error = ref<string | null>(null)
  const busyIds = ref<number[]>([]) // orders whose status is being saved
  const notice = ref('') // short message read out by screen readers

  // ---- actions ----
  async function fetchOrders(page = meta.value.page) {
    loading.value = true
    error.value = null
    try {
      const result = await api.listOrders({
        status: statusFilter.value || undefined,
        page,
        pageSize: PAGE_SIZE,
      })
      orders.value = result.data
      meta.value = result.meta
    } catch (err) {
      error.value = err instanceof ApiError ? err.message : 'Could not load orders'
    } finally {
      loading.value = false
    }
  }

  async function setStatusFilter(status: OrderStatus | '') {
    statusFilter.value = status
    await fetchOrders(1)
  }

  // Errors are re-thrown so the form can show them next to the fields.
  async function createOrder(input: NewOrder): Promise<Order> {
    const order = await api.createOrder(input)
    notice.value = `Order ${formatOrderId(order.id)} created`
    await fetchOrders()
    return order
  }

  async function changeStatus(id: number, status: OrderStatus) {
    busyIds.value.push(id)
    error.value = null
    try {
      const updated = await api.updateOrderStatus(id, status)
      notice.value = `Order ${formatOrderId(id)} is now ${updated.status}`
      if (statusFilter.value && updated.status !== statusFilter.value) {
        await fetchOrders() // it no longer belongs in the filtered list
      } else {
        orders.value = orders.value.map((o) => (o.id === id ? updated : o))
      }
    } catch (err) {
      error.value = err instanceof ApiError ? err.message : 'Could not update the order'
    } finally {
      busyIds.value = busyIds.value.filter((busyId) => busyId !== id)
    }
  }

  return {
    orders,
    meta,
    statusFilter,
    loading,
    error,
    busyIds,
    notice,
    fetchOrders,
    setStatusFilter,
    createOrder,
    changeStatus,
  }
})
