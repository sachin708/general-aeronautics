import { api } from "@/lib/api";

export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (details) => api.post("/auth/register", details),
  me: () => api.get("/auth/me"),
};

export const productService = {
  list: (query) => api.get("/products", query),
  categories: () => api.get("/products/categories"),
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  remove: (id) => api.delete(`/products/${id}`),
};

export const orderService = {
  list: (query) => api.get("/orders", query),
  create: (data) => api.post("/orders", data),
  complete: (id) => api.patch(`/orders/${id}/complete`),
  cancel: (id) => api.patch(`/orders/${id}/cancel`),
};

export const dashboardService = {
  summary: () => api.get("/dashboard/summary"),
};

export const notificationService = {
  list: () => api.get("/notifications"),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};

export const userService = {
  list: () => api.get("/users"),
  changeRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
};
