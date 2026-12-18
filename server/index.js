import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const secret = process.env.JWT_SECRET || "development-secret-change-this";
const port = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });
const tokenFor = (user) => jwt.sign({ sub: user.id, role: user.role }, secret, { expiresIn: "8h" });

function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  try { req.user = jwt.verify(token, secret); next(); } catch { res.status(401).json({ error: "Authentication required" }); }
}
function roles(...allowed) {
  return (req, res, next) => allowed.includes(req.user.role) ? next() : res.status(403).json({ error: "Forbidden" });
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "Name, email and password required" });
  try {
    const user = await prisma.user.create({ data: { name, email: email.toLowerCase(), passwordHash: await bcrypt.hash(password, 10), role: "CUSTOMER" } });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch { res.status(409).json({ error: "Email already exists" }); }
});

app.post("/api/auth/login", async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: String(req.body.email || "").toLowerCase() } });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.passwordHash))) return res.status(401).json({ error: "Invalid credentials" });
  res.json({ token: tokenFor(user), user: publicUser(user) });
});

app.get("/api/auth/me", auth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.sub } });
  user ? res.json(publicUser(user)) : res.status(404).json({ error: "User not found" });
});

app.get("/api/products", async (req, res) => {
  const { category, search } = req.query;
  res.json(await prisma.product.findMany({
    where: {
      ...(category ? { category: { name: String(category) } } : {}),
      ...(search ? { name: { contains: String(search) } } : {}),
    },
    include: { category: true },
    orderBy: { id: "asc" },
  }));
});
app.get("/api/products/:id", async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) }, include: { category: true, reviews: true } });
  product ? res.json(product) : res.status(404).json({ error: "Product not found" });
});

for (const [resource, model, fields] of [
  ["suppliers", "supplier", ["name", "email", "phone", "address"]],
  ["customers", "customer", ["name", "email", "phone", "address"]],
  ["expenses", "expense", ["description", "amount", "category"]],
]) {
  app.get(`/api/${resource}`, auth, roles("ADMIN", "MANAGER", "CASHIER"), async (_req, res) => res.json(await prisma[model].findMany({ orderBy: { id: "desc" } })));
  app.post(`/api/${resource}`, auth, roles("ADMIN", "MANAGER"), async (req, res) => {
    const data = Object.fromEntries(fields.filter((f) => req.body[f] !== undefined).map((f) => [f, f === "amount" ? Number(req.body[f]) : req.body[f]]));
    res.status(201).json(await prisma[model].create({ data }));
  });
  app.put(`/api/${resource}/:id`, auth, roles("ADMIN", "MANAGER"), async (req, res) => {
    const data = Object.fromEntries(fields.filter((f) => req.body[f] !== undefined).map((f) => [f, f === "amount" ? Number(req.body[f]) : req.body[f]]));
    res.json(await prisma[model].update({ where: { id: Number(req.params.id) }, data }));
  });
  app.delete(`/api/${resource}/:id`, auth, roles("ADMIN"), async (req, res) => { await prisma[model].delete({ where: { id: Number(req.params.id) } }); res.status(204).end(); });
}

app.get("/api/categories", async (_req, res) => { res.json(await prisma.category.findMany({ orderBy: { name: "asc" } })); });
app.post("/api/categories", auth, roles("ADMIN", "MANAGER"), async (req, res) => {
  if (!String(req.body.name || "").trim()) return res.status(400).json({ error: "Category name required" });
  try { res.status(201).json(await prisma.category.create({ data: { name: req.body.name.trim() } })); }
  catch { res.status(409).json({ error: "Category already exists" }); }
});
app.put("/api/categories/:id", auth, roles("ADMIN", "MANAGER"), async (req, res) => {
  if (!String(req.body.name || "").trim()) return res.status(400).json({ error: "Category name required" });
  try { res.json(await prisma.category.update({ where: { id: Number(req.params.id) }, data: { name: req.body.name.trim() } })); }
  catch { res.status(400).json({ error: "Unable to update category" }); }
});
app.delete("/api/categories/:id", auth, roles("ADMIN"), async (req, res) => {
  try { await prisma.category.delete({ where: { id: Number(req.params.id) } }); res.status(204).end(); }
  catch { res.status(400).json({ error: "Unable to delete category" }); }
});

app.post("/api/products", auth, roles("ADMIN", "MANAGER"), async (req, res) => {
  const b = req.body;
  res.status(201).json(await prisma.product.create({ data: { name: b.name, sku: b.sku, description: b.description || "", price: Number(b.price), costPrice: Number(b.costPrice), stockQty: Number(b.stockQty || 0), lowStockThreshold: Number(b.lowStockThreshold || 5), imageUrl: b.imageUrl || "", categoryId: b.categoryId ? Number(b.categoryId) : null } }));
});
app.put("/api/products/:id", auth, roles("ADMIN", "MANAGER"), async (req, res) => {
  const b = req.body;
  res.json(await prisma.product.update({ where: { id: Number(req.params.id) }, data: { name: b.name, sku: b.sku, description: b.description, price: b.price !== undefined ? Number(b.price) : undefined, costPrice: b.costPrice !== undefined ? Number(b.costPrice) : undefined, stockQty: b.stockQty !== undefined ? Number(b.stockQty) : undefined, lowStockThreshold: b.lowStockThreshold !== undefined ? Number(b.lowStockThreshold) : undefined, imageUrl: b.imageUrl, categoryId: b.categoryId ? Number(b.categoryId) : undefined } }));
});
app.delete("/api/products/:id", auth, roles("ADMIN"), async (req, res) => { await prisma.product.delete({ where: { id: Number(req.params.id) } }); res.status(204).end(); });

app.post("/api/inventory/adjust", auth, roles("ADMIN", "MANAGER", "CASHIER"), async (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity);
  const type = req.body.type === "OUT" ? "OUT" : "IN";
  if (!productId || quantity < 1) return res.status(400).json({ error: "Invalid adjustment" });
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || (type === "OUT" && product.stockQty < quantity)) return res.status(400).json({ error: "Invalid product or insufficient stock" });
  const updated = await prisma.$transaction(async (tx) => {
    await tx.stockMovement.create({ data: { productId, quantity, type, note: req.body.note || "" } });
    return tx.product.update({ where: { id: productId }, data: { stockQty: type === "IN" ? { increment: quantity } : { decrement: quantity } } });
  });
  res.json(updated);
});
app.get("/api/inventory/low-stock", auth, roles("ADMIN", "MANAGER", "CASHIER"), async (_req, res) => res.json(await prisma.$queryRaw`SELECT * FROM Product WHERE stockQty <= lowStockThreshold ORDER BY stockQty`));

app.post("/api/purchases", auth, roles("ADMIN", "MANAGER"), async (req, res) => {
  const { supplierId, items } = req.body;
  if (!items?.length) return res.status(400).json({ error: "Purchase items required" });
  try {
    const purchase = await prisma.$transaction(async (tx) => {
      const total = items.reduce((sum, i) => sum + Number(i.quantity) * Number(i.unitCost), 0);
      const created = await tx.purchase.create({ data: { supplierId: Number(supplierId), total, items: { create: items.map((i) => ({ productId: Number(i.productId), quantity: Number(i.quantity), unitCost: Number(i.unitCost) })) } }, include: { items: true } });
      for (const item of items) {
        await tx.product.update({ where: { id: Number(item.productId) }, data: { stockQty: { increment: Number(item.quantity) }, costPrice: Number(item.unitCost) } });
        await tx.stockMovement.create({ data: { productId: Number(item.productId), quantity: Number(item.quantity), type: "IN", note: `Purchase #${created.id}` } });
      }
      return created;
    });
    res.status(201).json(purchase);
  } catch (error) { res.status(400).json({ error: error.message }); }
});

app.post("/api/sales", auth, roles("ADMIN", "MANAGER", "CASHIER", "CUSTOMER"), async (req, res) => {
  const { items, type = "POS", paymentMethod = "cash", customerId } = req.body;
  if (!items?.length) return res.status(400).json({ error: "Sale items required" });
  if (type === "POS" && !["ADMIN", "MANAGER", "CASHIER"].includes(req.user.role)) return res.status(403).json({ error: "Forbidden" });
  try {
    const sale = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: Number(item.productId) } });
        if (!product || product.stockQty < Number(item.quantity)) throw new Error(`Insufficient stock: ${product?.name || item.productId}`);
        subtotal += product.price * Number(item.quantity);
      }
      const tax = Number((subtotal * 0.08).toFixed(2));
      const created = await tx.sale.create({ data: { type, paymentMethod, customerId: customerId ? Number(customerId) : null, cashierId: type === "POS" ? req.user.sub : null, customerUserId: type === "ONLINE" ? req.user.sub : null, subtotal, tax, total: subtotal + tax, items: { create: await Promise.all(items.map(async (i) => { const p = await tx.product.findUnique({ where: { id: Number(i.productId) } }); return { productId: p.id, quantity: Number(i.quantity), unitPrice: p.price }; })) } }, include: { items: true } });
      for (const item of items) {
        await tx.product.update({ where: { id: Number(item.productId) }, data: { stockQty: { decrement: Number(item.quantity) } } });
        await tx.stockMovement.create({ data: { productId: Number(item.productId), quantity: Number(item.quantity), type: "SALE", note: `Sale #${created.id}` } });
      }
      return created;
    });
    res.status(201).json(sale);
  } catch (error) { res.status(400).json({ error: error.message }); }
});
app.get("/api/sales", auth, roles("ADMIN", "MANAGER", "CASHIER"), async (_req, res) => res.json(await prisma.sale.findMany({ include: { items: { include: { product: true } }, customer: true }, orderBy: { id: "desc" } })));
app.get("/api/orders/mine", auth, async (req, res) => res.json(await prisma.sale.findMany({ where: { customerUserId: req.user.sub }, include: { items: { include: { product: true } } }, orderBy: { id: "desc" } })));

app.get("/api/reports/summary", auth, roles("ADMIN", "MANAGER"), async (_req, res) => {
  const sales = await prisma.sale.aggregate({ _sum: { total: true } });
  const expenses = await prisma.expense.aggregate({ _sum: { amount: true } });
  const income = sales._sum.total || 0, cost = expenses._sum.amount || 0;
  res.json({ income, expenses: cost, profit: income - cost });
});
app.get("/api/reports/sales.csv", auth, roles("ADMIN", "MANAGER"), async (_req, res) => {
  const sales = await prisma.sale.findMany({ orderBy: { id: "desc" } });
  res.type("text/csv").send(["id,type,subtotal,tax,total,paymentMethod,createdAt", ...sales.map((s) => [s.id,s.type,s.subtotal,s.tax,s.total,s.paymentMethod,s.createdAt.toISOString()].join(","))].join("\n"));
});

app.post("/api/newsletter", async (req, res) => {
  try { res.status(201).json(await prisma.newsletterSubscriber.create({ data: { email: req.body.email } })); } catch { res.status(409).json({ error: "Already subscribed" }); }
});
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: "All fields required" });
  res.status(201).json(await prisma.contactMessage.create({ data: { name, email, message } }));
});

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => console.log(`Smart Shop API http://localhost:${port}`));
}

export { app, prisma };
