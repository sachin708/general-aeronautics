import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

export function isLowStock(product) {
  return product.quantity < product.lowStockThreshold;
}

// `client` is either the normal prisma client or a transaction client, so an order
// can create its notifications inside the same transaction.
export function createLowStockNotification(client, product) {
  const message =
    product.quantity === 0
      ? `${product.name} (${product.sku}) is out of stock`
      : `${product.name} (${product.sku}) is running low: only ${product.quantity} left`;

  return client.notification.create({ data: { productId: product.id, message } });
}

export function listNotifications({ unreadOnly = false } = {}) {
  return prisma.notification.findMany({
    where: unreadOnly ? { isRead: false } : {},
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function markAsRead(id) {
  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) throw AppError.notFound("Notification not found");
  return prisma.notification.update({ where: { id }, data: { isRead: true } });
}

export function markAllAsRead() {
  return prisma.notification.updateMany({ where: { isRead: false }, data: { isRead: true } });
}
