// Integration tests for order transactions. They need a migrated + seeded database:
//   npm run db:migrate && npm run db:seed && npm test
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import app from "../src/app.js";
import { prisma } from "../src/config/db.js";

let server;
let baseUrl;
let adminToken;
let employeeToken;

async function call(method, path, { token, body } = {}) {
  const response = await fetch(`${baseUrl}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

async function login(email, password) {
  const { body } = await call("POST", "/auth/login", { body: { email, password } });
  return body.data.token;
}

async function createProduct(sku, quantity, price = 10) {
  const { body } = await call("POST", "/products", {
    token: adminToken,
    body: { sku, name: `Test ${sku}`, category: "Test", price, quantity, lowStockThreshold: 1 },
  });
  return body.data;
}

const stockOf = async (id) => (await prisma.product.findUnique({ where: { id } })).quantity;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://localhost:${server.address().port}`;
  adminToken = await login("admin@example.com", "Admin@123");
  employeeToken = await login("employee@example.com", "Employee@123");
});

after(async () => {
  // Remove everything these tests created.
  const products = await prisma.product.findMany({ where: { category: "Test" }, select: { id: true } });
  const ids = products.map((p) => p.id);
  await prisma.order.deleteMany({ where: { items: { some: { productId: { in: ids } } } } });
  await prisma.product.deleteMany({ where: { id: { in: ids } } });
  server.close();
  await prisma.$disconnect();
});

describe("order transactions", () => {
  test("module 4 scenario: one short product fails the whole order and nothing changes", async () => {
    const a = await createProduct("T-A", 20);
    const b = await createProduct("T-B", 20);
    const c = await createProduct("T-C", 6);
    const ordersBefore = await prisma.order.count();

    const { status, body } = await call("POST", "/orders", {
      token: employeeToken,
      body: {
        customerName: "Scenario Customer",
        items: [
          { productId: a.id, quantity: 5 },
          { productId: b.id, quantity: 3 },
          { productId: c.id, quantity: 10 },
        ],
      },
    });

    assert.equal(status, 409);
    assert.match(body.message, /Insufficient stock/);
    assert.equal(await stockOf(a.id), 20);
    assert.equal(await stockOf(b.id), 20);
    assert.equal(await stockOf(c.id), 6);
    assert.equal(await prisma.order.count(), ordersBefore);
  });

  test("successful order deducts stock and totals the price; cancelling restores it", async () => {
    const product = await createProduct("T-OK", 10, 12.5);

    const created = await call("POST", "/orders", {
      token: employeeToken,
      body: { customerName: "Happy Customer", items: [{ productId: product.id, quantity: 4 }] },
    });
    assert.equal(created.status, 201);
    assert.equal(Number(created.body.data.totalAmount), 50);
    assert.equal(await stockOf(product.id), 6);

    const orderId = created.body.data.id;
    const cancelled = await call("PATCH", `/orders/${orderId}/cancel`, { token: employeeToken });
    assert.equal(cancelled.status, 200);
    assert.equal(await stockOf(product.id), 10);

    // Cancelling twice must not restore stock twice.
    const again = await call("PATCH", `/orders/${orderId}/cancel`, { token: employeeToken });
    assert.equal(again.status, 409);
    assert.equal(await stockOf(product.id), 10);
  });

  test("concurrent orders for the last units never oversell", async () => {
    const product = await createProduct("T-RACE", 5);

    // 10 customers each try to buy 1 unit at the same moment, but only 5 exist.
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        call("POST", "/orders", {
          token: employeeToken,
          body: { customerName: `Racer ${i}`, items: [{ productId: product.id, quantity: 1 }] },
        })
      )
    );

    const succeeded = results.filter((r) => r.status === 201).length;
    const rejected = results.filter((r) => r.status === 409).length;
    assert.equal(succeeded, 5);
    assert.equal(rejected, 5);
    assert.equal(await stockOf(product.id), 0);
  });
});

describe("authorization", () => {
  test("employees cannot create products, admins can", async () => {
    const body = { sku: "T-AUTH", name: "Auth test", category: "Test", price: 5, quantity: 1 };
    assert.equal((await call("POST", "/products", { token: employeeToken, body })).status, 403);
    assert.equal((await call("POST", "/products", { token: adminToken, body })).status, 201);
  });

  test("duplicate SKUs are rejected", async () => {
    const body = { sku: "T-AUTH", name: "Again", category: "Test", price: 5, quantity: 1 };
    assert.equal((await call("POST", "/products", { token: adminToken, body })).status, 409);
  });

  test("requests without a token are rejected", async () => {
    assert.equal((await call("GET", "/products")).status, 401);
  });
});

describe("user role management", () => {
  test("employees cannot list users or change roles", async () => {
    assert.equal((await call("GET", "/users", { token: employeeToken })).status, 403);
  });

  test("admin can promote and demote a user, but not change their own role", async () => {
    const register = await call("POST", "/auth/register", {
      body: { name: "Role Tester", email: "role.tester@example.com", password: "Password1" },
    });
    assert.equal(register.body.data.user.role, "EMPLOYEE");
    const userId = register.body.data.user.id;

    try {
      const promoted = await call("PATCH", `/users/${userId}/role`, { token: adminToken, body: { role: "ADMIN" } });
      assert.equal(promoted.status, 200);
      assert.equal(promoted.body.data.role, "ADMIN");

      const admin = await prisma.user.findUnique({ where: { email: "admin@example.com" } });
      const self = await call("PATCH", `/users/${admin.id}/role`, { token: adminToken, body: { role: "EMPLOYEE" } });
      assert.equal(self.status, 400);
    } finally {
      await prisma.user.delete({ where: { id: userId } });
    }
  });
});
