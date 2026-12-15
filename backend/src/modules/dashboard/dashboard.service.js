import { prisma } from "../../config/db.js";

export async function getSummary() {
  const [totalProducts, totalOrders, pendingOrders, completedOrders, revenue, lowStockProducts] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { status: "COMPLETED" } }),
      // Revenue counts every order that has not been cancelled.
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      // Columns can't be compared in a Prisma filter, so this one is raw SQL.
      prisma.$queryRaw`
        SELECT "id", "sku", "name", "category", "quantity", "lowStockThreshold"
        FROM "Product"
        WHERE "quantity" < "lowStockThreshold"
        ORDER BY "quantity" ASC
        LIMIT 10`,
    ]);

  return {
    totalProducts,
    totalOrders,
    pendingOrders,
    completedOrders,
    totalRevenue: revenue._sum.totalAmount ?? 0,
    lowStockProducts,
  };
}
