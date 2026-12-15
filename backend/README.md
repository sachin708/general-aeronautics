# Backend

Express 5 + Prisma + PostgreSQL. See the [root README](../README.md) for setup and API docs.

```
src/
├── config/        env + database client
├── middleware/    auth (JWT + roles), validate (Zod), errorHandler
├── utils/         AppError, pagination
└── modules/       auth, products, orders, dashboard, notifications
                   each: routes -> controller -> service (+ validation)
```

Routes only wire things up, controllers handle HTTP, services hold the business logic and database work.
