import { createApp } from './app.js'
import { config } from './config.js'
import { openDatabase } from './db/connection.js'
import { insertSampleOrders } from './db/sample-orders.js'

const db = openDatabase(config.dbPath)

// First run (or a fresh deploy): fill the empty database with demo data.
const seeded = insertSampleOrders(db, { onlyIfEmpty: true })
if (seeded > 0) console.log(`Seeded ${seeded} sample orders`)

const app = createApp(db, { clientDist: config.clientDist })

app.listen(config.port, () => {
  console.log(`API running on http://localhost:${config.port}`)
})