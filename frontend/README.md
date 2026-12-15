# Frontend

Next.js (App Router) + Tailwind CSS. See the [root README](../README.md) for setup.

```
src/
├── app/            pages: (auth) login/register, (app) dashboard/products/orders
├── components/
│   ├── ui/         reusable pieces: Button, Field, Card, Table, Modal, Pagination, ...
│   ├── layout/     Sidebar, AppShell (auth guard), NotificationBell
│   ├── products/   ProductForm (add + edit)
│   └── orders/     OrderStatusBadge
├── context/        AuthContext (session), ToastContext (messages)
├── hooks/          useFetch, useForm, useDebounce
├── lib/            api.js (fetch wrapper + token), format.js
└── services/       one function per backend endpoint
```
