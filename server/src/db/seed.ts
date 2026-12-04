// npm run seed  ->  delete the table and inserts fresh demo orders.
import { config } from '../config.js'
import { openDatabase } from './connection.js'
import { insertSampleOrders } from './sample-orders.js'

const db = openDatabase(config.dbPath)
db.exec('DELETE FROM production_orders')
const count = insertSampleOrders(db)
console.log(`Seeded ${count} sample orders into ${config.dbPath}`)
db.close()