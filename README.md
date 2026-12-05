# Production Order Dashboard

A full-stack web application for tracking production orders, enforcing status workflows, and surfacing high-priority jobs based on due-date urgency and order volume.

**Live Demo:** https://production-order-dashboard-ske7.onrender.com/  
*(Note: Hosted on Render's free tier, so the instance sleeps after ~15 minutes of inactivity and takes ~1 minute to wake up on the first visit. Render's free disk is also ephemeral, meaning the SQLite database resets and re-seeds demo data on every deploy or restart.)*

---

## Screenshots

| Desktop View | Mobile View |
| :---: | :---: |
| ![Desktop Screenshot](docs/desktop.png) | ![Mobile Screenshot](docs/mobile.png) |

---

## Quick Start

**Requirements:** Node.js 22+ (`nvm use` if using nvm)

```bash
# 1. Install dependencies for root, server, and client
npm run install:all

# 2. Start both backend (:3000) and frontend (:5173) in dev mode
npm run dev

# 3. Run all backend + frontend tests
npm test

# 4. Build both apps and run in production mode on :3000
npm run build && npm start

# 5. Reset and re-seed the demo database
npm run seed
```

---

## Features

* **Order Management:** List, filter by status (`Pending`, `In Progress`, `Completed`), paginate, and create orders.
* **Controlled Status Workflow:** Enforces valid state transitions (`Pending ⇄ In Progress → Completed`) and prevents edits once an order is marked `Completed`.
* **Automated Priority Scoring:** Calculates a 0–100 priority score (`High`, `Medium`, `Low`) weighted 70% on due-date urgency (30-day window) and 30% on order size (1,000+ unit threshold).
* **End-to-End Validation:** Fast client-side checks paired with strict server-side Zod validation and uniform error payloads.
* **Responsive & Accessible UI:** Adapts cleanly between desktop tables and mobile layouts with semantic labels and ARIA attributes.

---

## API Reference

| Method | Path | Body / Query | Success | Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/orders` | `?status=&page=1&pageSize=20` | `200 { data, meta }` | `400` |
| `POST` | `/api/orders` | `{ productName, quantity, dueDate }` | `201 { data }` | `400` |
| `PATCH` | `/api/orders/:id` | `{ status }` | `200 { data }` | `400`, `404`, `409` |

**Standard Error Shape:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Some fields are invalid",
    "details": [{ "field": "quantity", "message": "Quantity must be greater than 0" }]
  }
}
```

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Vue components] --> Store[Pinia store] --> API[api/orders.ts]
  end
  API -- "HTTP /api/orders" --> Routes
  subgraph Server [Express server]
    Routes[routes: HTTP + validation] --> Service[service: business rules + priority]
    Service --> Repo[repository: SQL]
  end
  Repo --> DB[(SQLite)]
```

The repository is organized as a simple monorepo (`client/` and `server/`) with clear separation of concerns:

1. **Routes (**`order.routes.ts`**):** Handles HTTP request parsing and Zod schema validation before passing clean data inward.
2. **Service (**`order.service.ts` **&** `priority.ts`**):** Holds core business rules—status transition guards and priority calculations—without knowing anything about SQL or HTTP.
3. **Repository (**`order.repository.ts`**):** Encapsulates all SQLite queries so swapping the underlying database later only touches one layer.
4. **Single-Service Deployment:** In development, Vite proxies `/api` requests to Express on `:3000`. In production, Express serves the compiled Vue `dist/` bundle directly—eliminating CORS configuration and keeping deployment to a single service.

---

## Technical Choices

* **Vue 3 (**`<script setup>`**) + TypeScript:** Keeps templates, reactive state, and component styles cleanly scoped with minimal boilerplate and full type safety.
* **Pinia:** Centralizes order list state, active filters, and loading/error states across components without prop drilling.
* **Vite:** Fast local dev server with built-in `/api` proxy support and optimized production bundling.
* **Express 5:** Lightweight HTTP layer where custom error classes (`AppError`) and middleware keep request handling predictable.
* **Zod:** Validates and coerces incoming JSON bodies, URL params, and query strings at the API boundary while inferring TypeScript types automatically.
* **SQLite (**`better-sqlite3`**):** Zero-setup, fast synchronous SQL storage ideal for local development, in-memory testing, and single-instance demos.
* **Vitest + Supertest + Vue Test Utils:** Unified test runner covering pure unit logic, HTTP API integration tests against an in-memory database, and frontend component/store behavior. Vitest was chosen over Jest because it has the same API but runs TypeScript and ES modules without extra configuration.

---

## Scalability & Next Steps

* **What is already in place:** Composite indexing on `(status, due_date)`, server-side pagination capped at a max page size, strict input validation, and stateless API handlers.
* **Scaling data volume (thousands → millions of orders):** Migrate from SQLite to managed PostgreSQL (isolated to `order.repository.ts`), switch `OFFSET` pagination to cursor/keyset pagination (`WHERE (due_date, id) > (...)`) to avoid slow deep-page scans, and add full-text search and custom sorting.
* **Scaling traffic:** Run multiple stateless API replicas behind a load balancer, cache `GET /api/orders` responses in Redis (invalidating on `POST`/`PATCH`), and route dashboard reads to read replicas.
* **Moving toward microservices:** Because the `orders` module already isolates its domain logic, it can be extracted into a dedicated Order Service emitting events (`OrderCreated`, `OrderStatusChanged`) over RabbitMQ or Kafka—allowing Inventory services to reserve raw materials automatically and factory MES systems to mark batches `Completed` without manual input.
* **Production hardening:** Add optimistic locking (`updated_at` checks returning `409 Conflict` on concurrent edits), a status-change audit log, JWT authentication with role-based permissions, OpenAPI/Swagger documentation, and a trained ML model to replace the heuristic priority formula.

---

## Testing Strategy

* **Backend Unit & Integration Tests (**`server/`**):** Tests pure priority scoring and status transition rules directly, alongside full HTTP endpoint tests (`Supertest`) running against an isolated `:memory:` SQLite database to verify status codes, pagination metadata, and error payloads.
* **Frontend Unit Tests (**`client/`**):** Uses `Vitest` and `Vue Test Utils` with mocked API calls to verify Pinia store state updates, form validation feedback, table rendering, and status action buttons.
* **Next Step (E2E):** Add Playwright end-to-end tests to verify the full create → filter → complete user flow in a real headless browser.

---

## Assumptions

* **UTC Calendar Dates:** Due dates are treated as calendar dates (`YYYY-MM-DD`) normalized to midnight UTC so timezone differences never shift a due date by a day; new orders cannot be backdated into the past.
* **Display Formatting:** Orders use auto-incrementing database IDs formatted on the frontend as `PO-00001`.
* **Workflow Scope:** Status transitions follow `Pending ⇄ In Progress → Completed`. A `Cancelled` state was intentionally omitted for this scope and would be added alongside an audit trail.
* **Authentication:** Omitted per the assessment brief (single operator view); role-based access control (Manager vs. Operator) would be the first addition for multi-user deployment.
* **Seeding:** 30 deterministic demo orders (tea & teaware supply items across overdue, upcoming, and high-volume edge cases) are automatically inserted on startup only when the database is empty.
* **Denormalized Product Name:** `product_name` is stored directly as string on each order rather than a separate `products` master table to fit the free-text form scope; in a full ERP system, this would become a normalized product catalog with a name snapshot on historical orders.

---

## How This Helps SuDu AI Automate Routine Work

Today, a production manager spends a large part of their day just chasing status updates—checking spreadsheets, messaging floor supervisors on WhatsApp, and manually guessing which orders are at risk of missing deadlines. This dashboard replaces that manual tracking with a single live source of truth. Every order's status is updated in one place, invalid updates are blocked automatically, and the built-in priority score immediately highlights urgent or high-volume jobs without anyone having to calculate timelines by hand. More importantly, structuring orders around clear status events lays the groundwork for full workflow automation—where shop-floor machines can mark batches complete automatically, high-risk delays trigger proactive alerts, and AI scheduling assigns jobs without manual intervention.

---

## AI Usage Log

Detailed notes on how AI tools were used during development, code review, and debugging are documented in **[ai-log.md](./ai-log.md)**.