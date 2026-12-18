import { PrismaClient, Role, OrderType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = process.env.SEED_PASSWORD || "Password123!";
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();

  for (const [name, email, role] of [
    ["Administrator", "admin@smartshop.com", Role.ADMIN],
    ["Store Manager", "manager@smartshop.com", Role.MANAGER],
    ["Cashier", "cashier@smartshop.com", Role.CASHIER],
    ["Customer", "customer@smartshop.com", Role.CUSTOMER],
  ] as const) {
    await prisma.user.create({ data: { name, email, role, passwordHash: bcrypt.hashSync(password, 10) } });
  }

  const categories = await Promise.all(["Electronics", "Computers", "Fashion", "Accessories"].map((name) =>
    prisma.category.create({ data: { name } })
  ));
  const byName = Object.fromEntries(categories.map((category) => [category.name, category.id]));
  await prisma.supplier.create({ data: { name: "General Supply Co.", email: "orders@generalsupply.com", phone: "+1 555 0100" } });

  const catalog = [
    ["Premium Wireless Headphones", "ELEC-HEAD-001", "Electronics", 129, 75, 18, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"],
    ["Modern Smart Watch", "ACC-WATCH-001", "Accessories", 89, 48, 12, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"],
    ["Minimalist Sneakers", "FASH-SHOE-001", "Fashion", 75, 38, 26, "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"],
    ["Modern Backpack", "ACC-BACK-001", "Accessories", 59, 32, 9, "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"],
    ["Ultra-thin Everyday Laptop", "COMP-LAP-001", "Computers", 799, 520, 7, "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600"],
    ["Noise-cancelling Earbuds", "ELEC-EARB-001", "Electronics", 99, 55, 31, "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600"],
    ["Everyday Cotton Hoodie", "FASH-HOOD-001", "Fashion", 49, 24, 22, "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600"],
    ["Minimal Leather Wallet", "ACC-WALLET-001", "Accessories", 39, 18, 14, "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600"],
  ] as const;

  for (const [name, sku, category, price, costPrice, stockQty, imageUrl] of catalog) {
    await prisma.product.create({ data: { name, sku, categoryId: byName[category], price, costPrice, stockQty, lowStockThreshold: 5, imageUrl } });
  }
  console.log(`Seeded Smart Shop. Password: ${password}`);
}

main().finally(() => prisma.$disconnect());
