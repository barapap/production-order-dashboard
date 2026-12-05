import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import OrderTable from '../OrderTable.vue'
import type { Order } from '@/types/order'

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 1,
    productName: 'Jasmine Pu Erh 100g Pack',
    quantity: 1200,
    status: 'Pending',
    dueDate: '2099-12-31',
    createdAt: '2026-12-02T00:00:00.000Z',
    updatedAt: '2026-12-02T00:00:00.000Z',
    priority: { score: 30, level: 'Low' },
    ...overrides,
  }
}

describe('OrderTable', () => {
  it('renders one row per order with the formatted values', () => {
    const wrapper = mount(OrderTable, {
      props: {
        orders: [
          makeOrder(),
          makeOrder({ id: 2, productName: 'Aged Pu-erh Tea Cake (357g)', status: 'Completed' }),
        ],
        busyIds: [],
      },
    })

    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0]!.text()).toContain('PO-00001')
    expect(rows[0]!.text()).toContain('Jasmine Pu Erh 100g Pack')
    expect(rows[0]!.text()).toContain('31 Dec 2099')
    expect(rows[1]!.text()).toContain('Completed')
  })

  it('shows the right buttons for each status and emits changeStatus', async () => {
    const wrapper = mount(OrderTable, {
      props: { orders: [makeOrder({ id: 7, status: 'Pending' })], busyIds: [] },
    })

    const start = wrapper.get('button[aria-label="Start order PO-00007"]')
    await start.trigger('click')

    expect(wrapper.emitted('changeStatus')).toEqual([[7, 'In Progress']])
  })

  it('shows no action buttons for completed orders', () => {
    const wrapper = mount(OrderTable, {
      props: { orders: [makeOrder({ status: 'Completed' })], busyIds: [] },
    })
    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('disables buttons while an order is being saved', () => {
    const wrapper = mount(OrderTable, {
      props: { orders: [makeOrder({ id: 3 })], busyIds: [3] },
    })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
  })

  it('shows an empty message when there are no orders', () => {
    const wrapper = mount(OrderTable, { props: { orders: [], busyIds: [] } })
    expect(wrapper.text()).toContain('No orders to show.')
  })
})
