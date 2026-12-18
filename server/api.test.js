import "dotenv/config";
import test, { before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { execFileSync } from "node:child_process";

process.env.NODE_ENV = "test";
const { app, prisma } = await import("./index.js");

before(async () => {
  execFileSync("npx", ["tsx", "prisma/seed.ts"], { cwd: process.cwd(), stdio: "ignore" });
});

test("auth and catalog", async () => {
  const login = await request(app).post("/api/auth/login").send({ email: "admin@smartshop.com", password: "Password123!" });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.role, "ADMIN");

  const products = await request(app).get("/api/products");
  assert.equal(products.status, 200);
  assert.ok(products.body.length >= 8);
});

test("online sale decrements stock atomically", async () => {
  const login = await request(app).post("/api/auth/login").send({ email: "customer@smartshop.com", password: "Password123!" });
  const product = await prisma.product.findFirst();
  const beforeStock = product.stockQty;
  const sale = await request(app).post("/api/sales").set("Authorization", `Bearer ${login.body.token}`).send({
    type: "ONLINE", items: [{ productId: product.id, quantity: 1 }]
  });
  assert.equal(sale.status, 201);
  const after = await prisma.product.findUnique({ where: { id: product.id } });
  assert.equal(after.stockQty, beforeStock - 1);

  const mine = await request(app).get("/api/orders/mine").set("Authorization", `Bearer ${login.body.token}`);
  assert.equal(mine.status, 200);
  assert.ok(mine.body.length >= 1);
});

test("RBAC rejects customer POS and unauthenticated management", async () => {
  const login = await request(app).post("/api/auth/login").send({ email: "customer@smartshop.com", password: "Password123!" });
  const pos = await request(app).post("/api/sales").set("Authorization", `Bearer ${login.body.token}`).send({ type: "POS", items: [{ productId: 1, quantity: 1 }] });
  assert.equal(pos.status, 403);
  const protectedRoute = await request(app).get("/api/suppliers");
  assert.equal(protectedRoute.status, 401);
});

test("rejects missing and invalid tokens", async () => {
  assert.equal((await request(app).get("/api/suppliers")).status, 401);
  assert.equal((await request(app).get("/api/suppliers").set("Authorization", "Bearer invalid")).status, 401);
});

test("validates bad input and duplicate registration", async () => {
  const missing = await request(app).post("/api/auth/register").send({ email: "missing-name@test.com" });
  assert.equal(missing.status, 400);
  const duplicate = await request(app).post("/api/auth/register").send({ name: "Duplicate", email: "customer@smartshop.com", password: "Password123!" });
  assert.equal(duplicate.status, 409);
  const login = await request(app).post("/api/auth/login").send({ email: "admin@smartshop.com", password: "Password123!" });
  const badCategory = await request(app).post("/api/categories").set("Authorization", `Bearer ${login.body.token}`).send({});
  assert.equal(badCategory.status, 400);
});

test("admin can update and delete an expense", async () => {
  const login = await request(app).post("/api/auth/login").send({ email: "admin@smartshop.com", password: "Password123!" });
  const created = await request(app).post("/api/expenses").set("Authorization", `Bearer ${login.body.token}`).send({ description: "Test expense", amount: 12.5, category: "Test" });
  assert.equal(created.status, 201);
  const updated = await request(app).put(`/api/expenses/${created.body.id}`).set("Authorization", `Bearer ${login.body.token}`).send({ description: "Updated expense", amount: 20, category: "Test" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.description, "Updated expense");
  const deleted = await request(app).delete(`/api/expenses/${created.body.id}`).set("Authorization", `Bearer ${login.body.token}`);
  assert.equal(deleted.status, 204);
});
