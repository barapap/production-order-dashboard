import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { openDatabase } from '../src/db/connection.js'

// API tests: send real HTTP requests to the app (no port needed because of supertest + createApp), backed by a fresh in-memory database.

const FUTURE = '2099-12-31'
let app: ReturnType<typeof createApp>

beforeEach(() => {
  app = createApp(openDatabase(':memory:'))
})

const createOrder = (body: object) => request(app).post('/api/orders').send(body)

describe('POST /api/orders', () => {
  it('creates an order and returns 201', async () => {
    const res = await createOrder({ productName: 'Steel Shaft 40mm', quantity: 250, dueDate: FUTURE })

    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({
      id: 1,
      productName: 'Steel Shaft 40mm',
      quantity: 250,
      status: 'Pending',
      dueDate: FUTURE,
    })
    expect(res.body.data.priority).toHaveProperty('score')
  })

  it.each([
    [{ productName: 'X', quantity: 0, dueDate: FUTURE }, 'quantity'],
    [{ productName: 'X', quantity: -5, dueDate: FUTURE }, 'quantity'],
    [{ productName: 'X', quantity: 2.5, dueDate: FUTURE }, 'quantity'],
    [{ productName: 'X', quantity: '10', dueDate: FUTURE }, 'quantity'],
    [{ productName: '   ', quantity: 10, dueDate: FUTURE }, 'productName'],
    [{ productName: 'X', quantity: 10, dueDate: '2026-02-30' }, 'dueDate'],
    [{ productName: 'X', quantity: 10, dueDate: '2000-01-01' }, 'dueDate'],
  ])('rejects invalid input %j with 400 on "%s"', async (body, field) => {
    const res = await createOrder(body)

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.details.map((d: { field: string }) => d.field)).toContain(field)
  })

  it('returns 400 for a body that is not valid JSON', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Content-Type', 'application/json')
      .send('{"productName": ')

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_JSON')
  })
})

describe('GET /api/orders', () => {
  it('returns orders sorted by due date, with paging info', async () => {
    await createOrder({ productName: 'Later', quantity: 1, dueDate: '2099-06-01' })
    await createOrder({ productName: 'Sooner', quantity: 1, dueDate: '2099-01-01' })
    await createOrder({ productName: 'Latest', quantity: 1, dueDate: '2099-12-01' })

    const res = await request(app).get('/api/orders?page=1&pageSize=2')

    expect(res.status).toBe(200)
    expect(res.body.data.map((o: { productName: string }) => o.productName)).toEqual(['Sooner', 'Later'])
    expect(res.body.meta).toEqual({ page: 1, pageSize: 2, total: 3, totalPages: 2 })
  })

  it('filters by status', async () => {
    await createOrder({ productName: 'A', quantity: 1, dueDate: FUTURE })
    await createOrder({ productName: 'B', quantity: 1, dueDate: FUTURE })
    await request(app).patch('/api/orders/2').send({ status: 'In Progress' })

    const res = await request(app).get('/api/orders?status=In%20Progress')

    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].productName).toBe('B')
  })

  it('rejects an unknown status filter', async () => {
    const res = await request(app).get('/api/orders?status=Shipped')
    expect(res.status).toBe(400)
  })
})

describe('PATCH /api/orders/:id', () => {
  it('moves an order from Pending to In Progress', async () => {
    await createOrder({ productName: 'A', quantity: 1, dueDate: FUTURE })

    const res = await request(app).patch('/api/orders/1').send({ status: 'In Progress' })

    expect(res.status).toBe(200)
    expect(res.body.data.status).toBe('In Progress')
  })

  it('returns 409 for a status change that is not allowed', async () => {
    await createOrder({ productName: 'A', quantity: 1, dueDate: FUTURE })

    const res = await request(app).patch('/api/orders/1').send({ status: 'Completed' })

    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION')
  })

  it('returns 404 for an order that does not exist', async () => {
    const res = await request(app).patch('/api/orders/42').send({ status: 'In Progress' })
    expect(res.status).toBe(404)
  })

  it('returns 400 for an invalid id or status', async () => {
    expect((await request(app).patch('/api/orders/abc').send({ status: 'Pending' })).status).toBe(400)
    expect((await request(app).patch('/api/orders/1').send({ status: 'Done' })).status).toBe(400)
  })
})

describe('unknown routes', () => {
  it('returns 404 in the standard error shape', async () => {
    const res = await request(app).get('/api/nope')
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND')
  })
})