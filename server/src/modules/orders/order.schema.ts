import { z } from 'zod'
import { ORDER_STATUSES } from './order.types.js'

// Today as 'YYYY-MM-DD' (UTC) for sorting purpose
export const todayIso = (): string => new Date().toISOString().slice(0, 10)

// POST /api/orders
export const createOrderSchema = z.object({
  productName: z
    .string({ error: 'Product name is required' })
    .trim()
    .min(1, { error: 'Product name is required' })
    .max(120, { error: 'Product name must be 120 characters or fewer' }),
  quantity: z
    .number({ error: 'Quantity must be a number' })
    .int({ error: 'Quantity must be a whole number' })
    .positive({ error: 'Quantity must be greater than 0' })
    .max(1_000_000, { error: 'Quantity must be 1,000,000 or less' }),
  dueDate: z
    .iso.date({ error: 'Due date must be a real date in YYYY-MM-DD format', abort: true })
    .refine((date) => date >= todayIso(), { error: 'Due date cannot be in the past' }),
})

// PATCH /api/orders/:id
export const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, {
    error: `Status must be one of: ${ORDER_STATUSES.join(', ')}`,
  }),
})

// The ":id" part of the URL. URL parts are always strings, so coerce to a number.
export const idParamSchema = z.object({
  id: z.coerce.number({ error: 'Order id must be a number' }).int().positive(),
})

// Query string of GET /api/orders, e.g. ?status=Pending&page=2&pageSize=20
export const listQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>