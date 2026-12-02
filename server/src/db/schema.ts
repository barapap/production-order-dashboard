import type { DB } from './connection.js'

export const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS production_orders (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name  TEXT    NOT NULL,
    quantity      INTEGER NOT NULL CHECK (quantity > 0),
    status        TEXT    NOT NULL DEFAULT 'Pending'
                  CHECK (status IN ('Pending', 'In Progress', 'Completed')),
    due_date      TEXT    NOT NULL,  -- use YYYY-MM-DD format
    created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  -- index the list by status and due date (as per filter and sort needs)
  CREATE INDEX IF NOT EXISTS idx_orders_status_due ON production_orders (status, due_date);
  CREATE INDEX IF NOT EXISTS idx_orders_due        ON production_orders (due_date);
`

export function migrate(db: DB): void {
  db.exec(SCHEMA_SQL)
}