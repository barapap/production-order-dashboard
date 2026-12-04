// builds the express app
import express from 'express'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import type { DB } from './db/connection.js'
import { errorHandler, notFoundHandler } from './middleware/error-handler.js'
import { OrderRepository } from './modules/orders/order.repository.js'
import { createOrderRouter } from './modules/orders/order.routes.js'
import { OrderService } from './modules/orders/order.service.js'

interface AppOptions {
  clientDist?: string // folder of the built Vue app
}

// Builds the app but does NOT start listening
export function createApp(db: DB, options: AppOptions = {}) {
  const app = express()
  app.use(express.json({ limit: '100kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  // Wire the layers together: database -> repository -> service -> routes
  const orderService = new OrderService(new OrderRepository(db))
  app.use('/api/orders', createOrderRouter(orderService))

  app.use('/api', notFoundHandler)

  // Production: serve the built Vue app from the same server.
  if (options.clientDist && existsSync(options.clientDist)) {
    const dist = resolve(options.clientDist)
    app.use(express.static(dist))
    app.get('/{*path}', (_req, res) => res.sendFile(resolve(dist, 'index.html')))
  }

  app.use(errorHandler)
  return app
}