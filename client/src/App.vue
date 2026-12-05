<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import OrderForm from '@/components/OrderForm.vue'
import OrderTable from '@/components/OrderTable.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import { useOrdersStore } from '@/stores/orders'
import { ORDER_STATUSES, type OrderStatus } from '@/types/order'

const store = useOrdersStore()
// storeToRefs keeps these reactive when we pull them out of the store.
const { orders, meta, statusFilter, loading, error, busyIds, notice } = storeToRefs(store)

onMounted(() => store.fetchOrders(1))

function onFilterChange(event: Event) {
  store.setStatusFilter((event.target as HTMLSelectElement).value as OrderStatus | '')
}
</script>

<template>
  <a class="skip-link" href="#orders">Skip to orders</a>

  <header class="app-header">
    <h1>Production Orders</h1>
    <p class="muted">Track, create and update manufacturing orders.</p>
  </header>

  <main class="layout">
    <OrderForm />

    <section id="orders" class="card" aria-labelledby="orders-title">
      <div class="toolbar">
        <h2 id="orders-title">Orders</h2>
        <label class="filter">
          <span>Status</span>
          <select :value="statusFilter" @change="onFilterChange">
            <option value="">All</option>
            <option v-for="status in ORDER_STATUSES" :key="status" :value="status">
              {{ status }}
            </option>
          </select>
        </label>
      </div>

      <p v-if="error" class="error-banner" role="alert">{{ error }}</p>

      <div :aria-busy="loading">
        <OrderTable
          :orders="orders"
          :busy-ids="busyIds"
          @change-status="(id, status) => store.changeStatus(id, status)"
        />
      </div>

      <PaginationBar
        :page="meta.page"
        :total-pages="meta.totalPages"
        :total="meta.total"
        @go="(page) => store.fetchOrders(page)"
      />
    </section>
  </main>

  <!-- Screen readers announce changes here (e.g. "Order PO-00031 created"). -->
  <p class="sr-only" role="status" aria-live="polite">{{ notice }}</p>
</template>

<style scoped>
.app-header {
  margin-bottom: 1.5rem;
}

.app-header h1 {
  margin: 0;
}

.layout {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: minmax(260px, 320px) 1fr;
  align-items: start;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.toolbar h2 {
  margin: 0;
}

.filter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
}

select {
  font: inherit;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}

.error-banner {
  background: var(--red-bg);
  color: var(--danger);
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
}
</style>
