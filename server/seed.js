import bcrypt from "bcryptjs";
import db from "./db.js";

const seedPassword = process.env.SEED_PASSWORD || "Password123!";

db.exec("DELETE FROM sale_items; DELETE FROM sales; DELETE FROM purchase_items; DELETE FROM purchases; DELETE FROM stock_movements; DELETE FROM expenses; DELETE FROM products; DELETE FROM categories; DELETE FROM customers; DELETE FROM suppliers; DELETE FROM users;");

const insertUser = db.prepare("INSERT INTO users(name,email,password_hash,role) VALUES (?,?,?,?)");
for (const [name, email, role] of [
  ["Administrator", "admin@smartshop.test", "admin"],
  ["Store Manager", "manager@smartshop.test", "manager"],
  ["Cashier", "cashier@smartshop.test", "cashier"],
  ["Customer", "customer@smartshop.test", "customer"],
]) insertUser.run(name, email, bcrypt.hashSync(seedPassword, 10), role);

const cat = db.prepare("INSERT INTO categories(name) VALUES (?)");
const electronics = cat.run("Electronics").lastInsertRowid;
const fashion = cat.run("Fashion").lastInsertRowid;
const accessories = cat.run("Accessories").lastInsertRowid;

db.prepare("INSERT INTO products(name,sku,category_id,price,cost,stock,low_stock_threshold,image) VALUES (?,?,?,?,?,?,?,?)")
  .run("Premium Wireless Headphones", "ELEC-HEAD-001", electronics, 129, 75, 18, 5, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600");
db.prepare("INSERT INTO products(name,sku,category_id,price,cost,stock,low_stock_threshold,image) VALUES (?,?,?,?,?,?,?,?)")
  .run("Modern Smart Watch", "ACC-WATCH-001", accessories, 89, 48, 12, 5, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600");
db.prepare("INSERT INTO products(name,sku,category_id,price,cost,stock,low_stock_threshold,image) VALUES (?,?,?,?,?,?,?,?)")
  .run("Minimalist Sneakers", "FASH-SHOE-001", fashion, 75, 38, 26, 5, "https://images.unsplash.com/photo-1542291026-7eec264c27red?w=600");

db.prepare("INSERT INTO customers(name,email,phone) VALUES (?,?,?)").run("Walk-in Customer", "walkin@smartshop.test", "");
db.prepare("INSERT INTO suppliers(name,email,phone) VALUES (?,?,?)").run("General Supply Co.", "orders@generalsupply.test", "+1 555 0100");
db.prepare("INSERT INTO expenses(description,amount,category) VALUES (?,?,?)").run("Store utilities", 240, "Utilities");

console.log(`Seeded Smart Shop database. Password: ${seedPassword}`);
