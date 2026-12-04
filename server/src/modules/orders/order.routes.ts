import { Router } from 'express'
import type { OrderService } from './order.service.js'
import {
  createOrderSchema,
  idParamSchema,
  listQuerySchema,
  updateStatusSchema,
} from './order.schema.js'

// Routes for Express 5 is like controller in nestjs

export function createOrderRouter(service: OrderService): Router {
  const router = Router()

  // GET /api/orders?status=Pending&page=1&pageSize=20
  router.get('/', (req, res) => {
    const query = listQuerySchema.parse(req.query)
    res.json(service.list(query))
  })

  // POST /api/orders   body: { productName, quantity, dueDate }
  router.post('/', (req, res) => {
    const input = createOrderSchema.parse(req.body)
    res.status(201).json({ data: service.create(input) })
  })

  // PATCH /api/orders/:id   body: { status }
  router.patch('/:id', (req, res) => {
    const { id } = idParamSchema.parse(req.params)
    const { status } = updateStatusSchema.parse(req.body)
    res.json({ data: service.changeStatus(id, status) })
  })

  return router
}