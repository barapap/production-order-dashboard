export const config = {
  port: Number(process.env.PORT) || 3000,
  dbPath: process.env.DB_PATH ?? 'data/orders.db',
  clientDist: process.env.CLIENT_DIST ?? '../client/dist',
}
