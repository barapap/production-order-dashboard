<script setup lang="ts">
import type { Order, OrderStatus } from '@/types/order'
import { formatDate, formatOrderId, todayIso } from '@/utils/format'

defineProps<{
  orders: Order[]
  busyIds: number[]
}>()

const emit = defineEmits<{
  changeStatus: [id: number, status: OrderStatus]
}>()

// Which buttons each status gets. Mirrors the server's allowed transitions.
const NEXT_ACTIONS: Record<OrderStatus, { label: string; to: OrderStatus }[]> = {
  Pending: [{ label: 'Start', to: 'In Progress' }],
  'In Progress': [
    { label: 'Pause', to: 'Pending' },
    { label: 'Complete', to: 'Completed' },
  ],
  Completed: [],
}

const today = todayIso()
const isOverdue = (order: Order) => order.status !== 'Completed' && order.dueDate < today
const statusClass = (status: OrderStatus) =>
  `badge status-${status.toLowerCase().replace(' ', '-')}`
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="sr-only">
        Production orders
      </caption>
      <thead>
        <tr>
          <th scope="col">Order ID</th>
          <th scope="col">Product</th>
          <th scope="col" class="num">Quantity</th>
          <th scope="col">Status</th>
          <th scope="col">Due date</th>
          <th scope="col">Priority</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="orders.length === 0">
          <td colspan="7" class="empty">No orders to show.</td>
        </tr>
        <tr v-for="order in orders" :key="order.id">
          <td data-label="Order ID" class="mono">{{ formatOrderId(order.id) }}</td>
          <td data-label="Product">{{ order.productName }}</td>
          <td data-label="Quantity" class="num">{{ order.quantity.toLocaleString() }}</td>
          <td data-label="Status">
            <span :class="statusClass(order.status)">{{ order.status }}</span>
          </td>
          <td data-label="Due date">
            {{ formatDate(order.dueDate) }}
            <span v-if="isOverdue(order)" class="overdue">Overdue</span>
          </td>
          <td data-label="Priority">
            <span
              :class="`badge priority-${order.priority.level.toLowerCase()}`"
              :title="`Priority score ${order.priority.score} out of 100`"
            >
              {{ order.priority.level }} · {{ order.priority.score }}
            </span>
          </td>
          <td data-label="Actions" class="actions">
            <button
              v-for="action in NEXT_ACTIONS[order.status]"
              :key="action.to"
              type="button"
              class="btn btn-small"
              :disabled="busyIds.includes(order.id)"
              :aria-label="`${action.label} order ${formatOrderId(order.id)}`"
              @click="emit('changeStatus', order.id, action.to)"
            >
              {{ action.label }}
            </button>
            <span v-if="NEXT_ACTIONS[order.status].length === 0" class="muted">Done</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

th,
td {
  text-align: left;
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

th {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--muted);
  white-space: nowrap;
}

.num {
  text-align: right;
}

.mono {
  font-family: ui-monospace, monospace;
  white-space: nowrap;
}

.empty {
  text-align: center;
  color: var(--muted);
  padding: 2rem;
}

.actions {
  white-space: nowrap;
}

.actions .btn + .btn {
  margin-left: 0.4rem;
}

.overdue {
  margin-left: 0.4rem;
  color: var(--danger);
  font-size: 0.8rem;
  font-weight: 600;
}

.badge {
  display: inline-block;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

.status-pending {
  background: var(--amber-bg);
  color: var(--amber);
}
.status-in-progress {
  background: var(--blue-bg);
  color: var(--blue);
}
.status-completed {
  background: var(--green-bg);
  color: var(--green);
}
.priority-high {
  background: var(--red-bg);
  color: var(--danger);
}
.priority-medium {
  background: var(--amber-bg);
  color: var(--amber);
}
.priority-low {
  background: var(--grey-bg);
  color: var(--muted);
}

/* Phones and narrow tablets: each row becomes a card, each cell shows its column name.
   1000px because the table needs about 900px, plus the page and card padding. */
@media (max-width: 1000px) {
  thead {
    display: none;
  }

  table,
  tbody,
  tr,
  td {
    display: block;
    width: 100%;
  }

  tr {
    border: 1px solid var(--border);
    border-radius: 10px;
    margin-bottom: 0.75rem;
    padding: 0.25rem 0;
  }

  td {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.5rem;
    border-bottom: none;
    padding: 0.4rem 0.9rem;
    text-align: right;
  }

  td::before {
    content: attr(data-label);
    font-family: system-ui, sans-serif;
    font-weight: 600;
    color: var(--muted);
    text-align: left;
    margin-right: auto; /* label on the left, values grouped on the right */
  }

  .empty::before {
    content: none;
  }
}
</style>
