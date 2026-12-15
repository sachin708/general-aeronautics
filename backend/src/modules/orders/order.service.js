import crypto from "node:crypto";
import { prisma } from "../../config/db.js";
import { Prisma } from "../../generated/prisma/client.ts";
import { AppError } from "../../utils/AppError.js";
import { buildPageMeta, getPagination } from "../../utils/pagination.js";
import { createLowStockNotification, isLowStock } from "../notifications/notification.service.js";

const orderInclude = {
  items: { include: { product: { select: { id: true, name: true, sku: true } } } },
  createdBy: { select: { id: true, name: true } },
};

function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${date}-${suffix}`;
}

// If the same product was added twice, add the quantities together.
function mergeDuplicateItems(items) {
  const quantities = new Map();
  for (const { productId, quantity } of items) {
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }
  // Sorted by id so concurrent orders always lock rows in the same order (avoids deadlocks).
  return [...quantities.entries()]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId - b.productId);
}

/**
 * Creates an order, all-or-nothing.
 *
 * Everything below runs inside ONE database transaction. If any step throws
 * (for example a product has too little stock) PostgreSQL rolls the whole
 * transaction back, so no stock is deducted and no half-finished order is saved.
 */
export async function createOrder({ customerName, customerEmail, items }, userId) {
  const lines = mergeDuplicateItems(items);
  const productIds = lines.map((line) => line.productId);

  return prisma.$transaction(async (tx) => {
    // 1. Load the products and check everything exists and has enough stock.
    //    Collecting *all* problems lets us show the user the full list in one go.
    const products = await tx.product.findMany({ where: { id: { in: productIds } } });
    const productById = new Map(products.map((product) => [product.id, product]));

    const problems = [];
    for (const line of lines) {
      const product = productById.get(line.productId);
      if (!product) {
        problems.push({ productId: line.productId, message: "Product does not exist" });
      } else if (product.quantity < line.quantity) {
        problems.push({
          productId: product.id,
          message: `Insufficient stock for "${product.name}": requested ${line.quantity}, available ${product.quantity}`,
        });
      }
    }
    if (problems.length > 0) {
      throw AppError.conflict("Order cannot be placed: " + problems.map((p) => p.message).join("; "), problems);
    }

    // 2. Deduct stock. The `quantity >= requested` condition is part of the UPDATE itself,
    //    so two orders racing for the last units cannot both succeed: PostgreSQL makes the
    //    second one wait for the first, then re-checks the condition and matches 0 rows.
    for (const line of lines) {
      const { count } = await tx.product.updateMany({
        where: { id: line.productId, quantity: { gte: line.quantity } },
        data: { quantity: { decrement: line.quantity } },
      });

      if (count === 0) {
        const name = productById.get(line.productId).name;
        throw AppError.conflict(`Insufficient stock for "${name}". Someone else just ordered it, please try again.`);
      }
    }

    // 3. Price the order from the database (never trust prices sent by the client).
    const orderItems = lines.map((line) => {
      const unitPrice = productById.get(line.productId).price;
      return { productId: line.productId, quantity: line.quantity, unitPrice, lineTotal: unitPrice.mul(line.quantity) };
    });
    const totalAmount = orderItems.reduce((sum, item) => sum.add(item.lineTotal), new Prisma.Decimal(0));

    // 4. Save the order together with its items.
    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName,
        customerEmail: customerEmail || null,
        totalAmount,
        createdById: userId,
        items: { create: orderItems },
      },
      include: orderInclude,
    });

    // 5. Raise a notification for every product that has just dropped below its low-stock level.
    const updatedProducts = await tx.product.findMany({ where: { id: { in: productIds } } });
    for (const updated of updatedProducts) {
      const before = productById.get(updated.id);
      if (isLowStock(updated) && !isLowStock(before)) {
        await createLowStockNotification(tx, updated);
      }
    }

    return order;
  });
}

// Admins see every order, employees only see the ones they created.
function visibilityFilter(user) {
  return user.role === "ADMIN" ? {} : { createdById: user.id };
}

export async function listOrders({ page, limit, status }, user) {
  const where = { ...visibilityFilter(user), ...(status && { status }) };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      ...getPagination({ page, limit }),
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, meta: buildPageMeta({ page, limit, total }) };
}

export async function getOrder(id, user) {
  const order = await prisma.order.findFirst({
    where: { id, ...visibilityFilter(user) },
    include: orderInclude,
  });
  if (!order) throw AppError.notFound("Order not found");
  return order;
}

// PENDING -> COMPLETED
export async function completeOrder(id, user) {
  await getOrder(id, user);

  const { count } = await prisma.order.updateMany({
    where: { id, status: "PENDING" },
    data: { status: "COMPLETED" },
  });
  if (count === 0) throw AppError.conflict("Only pending orders can be completed");

  return getOrder(id, user);
}

/**
 * Cancels a PENDING order and puts its stock back, again in a single transaction.
 * The status change is a conditional update (WHERE status = 'PENDING'), so
 * pressing "cancel" twice can never restore the stock twice.
 */
export async function cancelOrder(id, user) {
  const order = await getOrder(id, user);

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
    if (count === 0) {
      throw AppError.conflict(`A ${order.status.toLowerCase()} order cannot be cancelled`);
    }

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { quantity: { increment: item.quantity } },
      });
    }
  });

  return getOrder(id, user);
}
