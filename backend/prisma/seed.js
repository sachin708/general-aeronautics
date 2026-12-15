// Creates demo data: one admin, one employee and a few products.
// Run with: npm run db:seed
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/db.js";
import { syncLowStockNotifications } from "../src/modules/notifications/notification.service.js";
import { completeOrder, createOrder } from "../src/modules/orders/order.service.js";

const users = [
  { name: "Admin User", email: "admin@example.com", password: "Admin@123", role: "ADMIN" },
  { name: "Emma Employee", email: "employee@example.com", password: "Employee@123", role: "EMPLOYEE" },
];

const products = [
  { sku: "LAP-001", name: "Business Laptop 14\"", category: "Electronics", price: 899.99, quantity: 25, lowStockThreshold: 10 },
  { sku: "MON-002", name: "27\" 4K Monitor", category: "Electronics", price: 329.0, quantity: 40, lowStockThreshold: 10 },
  { sku: "KEY-003", name: "Mechanical Keyboard", category: "Accessories", price: 79.5, quantity: 8, lowStockThreshold: 10 },
  { sku: "MOU-004", name: "Wireless Mouse", category: "Accessories", price: 24.99, quantity: 120, lowStockThreshold: 10 },
  { sku: "CHR-005", name: "Ergonomic Office Chair", category: "Furniture", price: 249.0, quantity: 15, lowStockThreshold: 10 },
  { sku: "DSK-006", name: "Standing Desk", category: "Furniture", price: 459.0, quantity: 6, lowStockThreshold: 10 },
  { sku: "PRN-007", name: "Laser Printer", category: "Electronics", price: 189.0, quantity: 3, lowStockThreshold: 10 },
  { sku: "PAP-008", name: "A4 Paper Box (5 reams)", category: "Stationery", price: 22.0, quantity: 200, lowStockThreshold: 10 },
];

for (const { password, ...user } of users) {
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email: user.email },
    update: {},
    create: { ...user, passwordHash },
  });
}

for (const product of products) {
  await prisma.product.upsert({ where: { sku: product.sku }, update: {}, create: product });
}

// Sample orders (only when there are none yet). They go through the real createOrder,
// so stock is deducted exactly as it would be for a customer order.
if ((await prisma.order.count()) === 0) {
  const employee = await prisma.user.findUnique({ where: { email: "employee@example.com" } });
  const sku = async (code) => (await prisma.product.findUnique({ where: { sku: code } })).id;

  await createOrder(
    {
      customerName: "Skyline Tech Pvt Ltd",
      customerEmail: "purchasing@skyline.example",
      items: [
        { productId: await sku("LAP-001"), quantity: 3 },
        { productId: await sku("MOU-004"), quantity: 5 },
      ],
    },
    employee.id
  );

  const completed = await createOrder(
    {
      customerName: "Northwind Offices",
      customerEmail: "orders@northwind.example",
      items: [
        { productId: await sku("CHR-005"), quantity: 2 },
        { productId: await sku("PAP-008"), quantity: 10 },
      ],
    },
    employee.id
  );
  await completeOrder(completed.id, employee);
}

const alerts = await syncLowStockNotifications();
console.log(`Low-stock alerts created: ${alerts}`);

console.log("Seed complete.");
console.log("  Admin:    admin@example.com / Admin@123");
console.log("  Employee: employee@example.com / Employee@123");
await prisma.$disconnect();
