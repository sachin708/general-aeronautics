import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import { buildPageMeta, getPagination } from "../../utils/pagination.js";
import { createLowStockNotification, isLowStock } from "../notifications/notification.service.js";

export async function listProducts({ page, limit, search, category, lowStock }) {
  const where = {
    ...(category && { category: { equals: category, mode: "insensitive" } }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  if (lowStock === "true") {
    // Prisma can't compare two columns in a filter, so low stock is filtered in SQL.
    const rows = await prisma.$queryRaw`
      SELECT "id" FROM "Product" WHERE "quantity" < "lowStockThreshold"`;
    where.id = { in: rows.map((row) => row.id) };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...getPagination({ page, limit }),
    }),
    prisma.product.count({ where }),
  ]);

  return { products, meta: buildPageMeta({ page, limit, total }) };
}

export async function listCategories() {
  const rows = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });
  return rows.map((row) => row.category);
}

export async function getProduct(id) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw AppError.notFound("Product not found");
  return product;
}

export async function createProduct(data) {
  // The unique index on `sku` is the real guard; the check gives a friendlier message.
  const duplicate = await prisma.product.findUnique({ where: { sku: data.sku } });
  if (duplicate) throw AppError.conflict(`SKU "${data.sku}" is already in use`);

  const product = await prisma.product.create({ data });
  if (isLowStock(product)) await createLowStockNotification(prisma, product);
  return product;
}

export async function updateProduct(id, data) {
  const existing = await getProduct(id);

  if (data.sku && data.sku !== existing.sku) {
    const duplicate = await prisma.product.findUnique({ where: { sku: data.sku } });
    if (duplicate) throw AppError.conflict(`SKU "${data.sku}" is already in use`);
  }

  const product = await prisma.product.update({ where: { id }, data });

  // Only alert when the product *becomes* low on stock, not on every edit.
  if (isLowStock(product) && !isLowStock(existing)) {
    await createLowStockNotification(prisma, product);
  }
  return product;
}

export async function deleteProduct(id) {
  await getProduct(id);

  // Products that appear in past orders must stay, otherwise order history would break.
  const usedInOrders = await prisma.orderItem.count({ where: { productId: id } });
  if (usedInOrders > 0) {
    throw AppError.conflict(
      "This product is part of existing orders and cannot be deleted. Set its quantity to 0 instead."
    );
  }

  await prisma.product.delete({ where: { id } });
}
