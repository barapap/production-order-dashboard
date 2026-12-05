<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ApiError } from '@/api/http'
import { useOrdersStore } from '@/stores/orders'
import { todayIso } from '@/utils/format'

const store = useOrdersStore()

type Field = 'productName' | 'quantity' | 'dueDate'

// v-model writes straight into this object.
const form = reactive({
  productName: '',
  quantity: null as number | null,
  dueDate: '',
})
const errors = reactive<Partial<Record<Field, string>>>({})
const formError = ref('')
const submitting = ref(false)
const minDate = todayIso()

function clearErrors() {
  for (const key of Object.keys(errors) as Field[]) delete errors[key]
  formError.value = ''
}

// Checks in the browser for fast feedback (as first typecheck gate).
// The server checks again (as next gate).
function validate(): boolean {
  clearErrors()
  if (!form.productName.trim()) errors.productName = 'Product name is required'
  if (form.quantity === null || !Number.isInteger(form.quantity) || form.quantity < 1) {
    errors.quantity = 'Quantity must be a whole number greater than 0'
  }
  if (!form.dueDate) errors.dueDate = 'Due date is required'
  else if (form.dueDate < minDate) errors.dueDate = 'Due date cannot be in the past'
  return Object.keys(errors).length === 0
}

async function onSubmit() {
  if (!validate()) return
  submitting.value = true
  try {
    await store.createOrder({
      productName: form.productName.trim(),
      quantity: form.quantity as number,
      dueDate: form.dueDate,
    })
    form.productName = ''
    form.quantity = null
    form.dueDate = ''
  } catch (err) {
    if (err instanceof ApiError && err.details.length) {
      // Show the server's messages next to the matching fields.
      for (const detail of err.details) errors[detail.field as Field] = detail.message
    } else {
      formError.value = err instanceof Error ? err.message : 'Could not create the order'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form
    class="card order-form"
    novalidate
    aria-labelledby="new-order-title"
    @submit.prevent="onSubmit"
  >
    <h2 id="new-order-title">New production order</h2>

    <div class="field">
      <label for="productName">Product name</label>
      <input
        id="productName"
        v-model="form.productName"
        type="text"
        maxlength="120"
        autocomplete="off"
        :aria-invalid="!!errors.productName"
        :aria-describedby="errors.productName ? 'productName-error' : undefined"
      />
      <p v-if="errors.productName" id="productName-error" class="field-error">
        {{ errors.productName }}
      </p>
    </div>

    <div class="field">
      <label for="quantity">Quantity</label>
      <input
        id="quantity"
        v-model.number="form.quantity"
        type="number"
        min="1"
        step="1"
        inputmode="numeric"
        :aria-invalid="!!errors.quantity"
        :aria-describedby="errors.quantity ? 'quantity-error' : undefined"
      />
      <p v-if="errors.quantity" id="quantity-error" class="field-error">{{ errors.quantity }}</p>
    </div>

    <div class="field">
      <label for="dueDate">Due date</label>
      <input
        id="dueDate"
        v-model="form.dueDate"
        type="date"
        :min="minDate"
        :aria-invalid="!!errors.dueDate"
        :aria-describedby="errors.dueDate ? 'dueDate-error' : undefined"
      />
      <p v-if="errors.dueDate" id="dueDate-error" class="field-error">{{ errors.dueDate }}</p>
    </div>

    <p v-if="formError" class="field-error" role="alert">{{ formError }}</p>

    <button type="submit" class="btn btn-primary" :disabled="submitting">
      {{ submitting ? 'Creating…' : 'Create order' }}
    </button>
  </form>
</template>

<style scoped>
.order-form {
  display: grid;
  gap: 1rem;
  align-content: start;
}

.field {
  display: grid;
  gap: 0.35rem;
}

label {
  font-weight: 600;
  font-size: 0.9rem;
}

input {
  font: inherit;
  padding: 0.55rem 0.7rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}

input[aria-invalid='true'] {
  border-color: var(--danger);
}

.field-error {
  color: var(--danger);
  font-size: 0.85rem;
  margin: 0;
}

/* Tablet and up: the form sits above the table, so put the fields in one row. */
@media (min-width: 721px) {
  .order-form {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(9.5rem, 1fr) auto;
    align-items: start;
  }

  .order-form > h2,
  .order-form > [role='alert'] {
    grid-column: 1 / -1;
  }

  .order-form input {
    width: 100%;
    min-width: 0;
  }

  .order-form > button {
    margin-top: 1.7rem; /* line up with the inputs, below their labels */
    white-space: nowrap;
  }
}
</style>
