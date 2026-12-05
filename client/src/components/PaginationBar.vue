<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  totalPages: number
  total: number
}>()

const emit = defineEmits<{ go: [page: number] }>()

const summary = computed(
  () => `Page ${props.page} of ${Math.max(props.totalPages, 1)} · ${props.total} orders`,
)
</script>

<template>
  <nav class="pagination" aria-label="Order pages">
    <button type="button" class="btn btn-small" :disabled="page <= 1" @click="emit('go', page - 1)">
      Previous
    </button>
    <span>{{ summary }}</span>
    <button
      type="button"
      class="btn btn-small"
      :disabled="page >= totalPages"
      @click="emit('go', page + 1)"
    >
      Next
    </button>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
  font-size: 0.9rem;
  color: var(--muted);
}
</style>
