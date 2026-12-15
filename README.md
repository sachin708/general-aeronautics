# General Aeronautics: Inventory & Order Management

A warehouse system for managing products, stock and customer orders.

- **Backend:** Node.js, Express 5, PostgreSQL, Prisma, JWT auth, Zod validation
- **Frontend:** Next.js (React), Tailwind CSS

```
general-aeronautics/
├── backend/    REST API (see backend/src/modules for each feature)
└── frontend/   React UI
```

## Features

| Module | What it does |
| --- | --- |
| Auth | Register / login, bcrypt-hashed passwords, JWT, `ADMIN` and `EMPLOYEE` roles |
| Inventory | Product CRUD (admin only for writes), unique SKUs, search, category filter, pagination, low-stock alerts |
| Orders | Multi-product orders, automatic totals, stock check + deduction, cancel with stock restore, full history |
| Transactions | An order is all-or-nothing, and concurrent orders can't oversell (see below) |
| Dashboard | Totals for products, orders, pending, completed, revenue and low-stock list |

## Setup

**Requirements:** Node.js 22.18 or newer, PostgreSQL 14+.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # then set DATABASE_URL and JWT_SECRET
npm run db:deploy           # creates the tables (runs prisma/migrations)
npm run db:seed             # demo admin, employee and products
npm run dev                 # http://localhost:5000
```

Create an empty PostgreSQL database first (e.g. `createdb general_aeronautics`) and put its URL in `.env`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # API URL, defaults to http://localhost:5000/api
npm run dev                 # http://localhost:3000
```

### Demo accounts (from the seed)

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@example.com | Admin@123 |
| Employee | employee@example.com | Employee@123 |

Public registration always creates an **Employee**, so nobody can make themselves an admin.

### Tests

```bash
cd backend
npm test        # needs the migrated + seeded database
```

The tests cover the Module 4 scenario, cancel/restore, a 10-way concurrent race for 5 units, and role checks.

## API overview

All routes are under `/api`. Everything except register/login needs `Authorization: Bearer <token>`.
Import `backend/docs/postman_collection.json` into Postman. Run the two login requests first and they store the tokens.

| Method | Route | Who |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | public |
| GET | `/auth/me` | any user |
| GET | `/products?page&limit&search&category&lowStock` | any user |
| GET | `/products/categories`, `/products/:id` | any user |
| POST / PUT / DELETE | `/products`, `/products/:id` | admin |
| POST | `/orders` | any user |
| GET | `/orders?page&limit&status`, `/orders/:id` | admins see all, employees see their own |
| PATCH | `/orders/:id/complete`, `/orders/:id/cancel` | owner or admin |
| GET | `/dashboard/summary` | any user |
| GET / PATCH | `/notifications`, `/notifications/:id/read`, `/notifications/read-all` | any user |
| GET | `/users` | admin |
| PATCH | `/users/:id/role` | admin (cannot change own role) |

Errors always look like `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`.

## Database

The schema is in `backend/prisma/schema.prisma` and the SQL migration in `backend/prisma/migrations/`.

```
User ──< Order ──< OrderItem >── Product ──< Notification
```

- `Product.sku` is **unique**; `category` and `name` are indexed for filtering and search.
- `OrderItem.unitPrice` stores the price **at the time of purchase**, so later price changes don't rewrite history.
- Products that appear in an order can't be deleted (`onDelete: Restrict`), which keeps order history intact.
- The migration adds `CHECK` constraints (`quantity >= 0`), so even a buggy query can't create negative stock.

## How transactions and concurrency work

The code is in `backend/src/modules/orders/order.service.js`.

**All-or-nothing.** `createOrder` runs inside one `prisma.$transaction`. It reads the products, checks stock for every line, deducts stock, saves the order and its items, and raises low-stock notifications. If any step throws, PostgreSQL rolls the entire transaction back. For the assignment's example (A×5, B×3, C×10 when C has 6), the order fails with a `409` and the message *"Insufficient stock for "Product C": requested 10, available 6"*. A and B keep their stock and no order row exists.

**Concurrent orders.** Checking stock and then updating it in two steps would let two customers both pass the check for the last unit. Instead, the deduction is a single conditional statement:

```sql
UPDATE "Product" SET quantity = quantity - $n WHERE id = $id AND quantity >= $n
```

PostgreSQL row-locks the product, so a second order for the same product waits for the first to commit, then re-evaluates the `WHERE` clause. If the stock is gone it updates 0 rows, and the service throws, which rolls that order back. The `CHECK (quantity >= 0)` constraint is a second line of defence. Lines are sorted by product id before locking so two orders touching the same products can't deadlock.

**Cancelling.** `cancelOrder` flips `PENDING → CANCELLED` with `WHERE status = 'PENDING'` and restores stock in the same transaction. Clicking cancel twice (or two admins at once) can't restore the stock twice, because the second update matches 0 rows.

## Business rules worth knowing

- Order lifecycle: `PENDING` (stock reserved) → `COMPLETED`, or `PENDING` → `CANCELLED`. Only pending orders can be cancelled.
- Revenue on the dashboard is the total of all **non-cancelled** orders.
- A low-stock notification is created when a product *drops below* its threshold (default 10) (on an order, or when an admin edits it), not on every change.
- Prices are always taken from the database, never from the client.

## Deliverables

| Item | Where |
| --- | --- |
| Source code | `backend/` and `frontend/` |
| Setup instructions | this README |
| Database schema / migrations | `backend/prisma/schema.prisma`, `backend/prisma/migrations/` |
| Postman collection | `backend/docs/postman_collection.json` |
| Environment samples | `backend/.env.example`, `frontend/.env.example` |
| Demo video | <!-- paste Drive link here --> |
| Transactions & concurrency explanation | "How transactions and concurrency work" above |
