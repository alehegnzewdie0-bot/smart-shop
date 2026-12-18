import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

async function api(path, options = {}) {
  const token = localStorage.getItem("smartshop-token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) throw new Error((await response.json()).error || "Request failed");
  return response.status === 204 ? null : response.json();
}

export function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@smartshop.com");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api(mode === "login" ? "/auth/login" : "/auth/register", { method: "POST", body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }), headers: {} });
      localStorage.setItem("smartshop-token", data.token);
      localStorage.setItem("smartshop-user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="management-login">
      <form onSubmit={submit}>
        <h1>{mode === "login" ? "Sign in" : "Create account"}</h1>
        <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "Create account" : "Use existing account"}</button>
        {mode === "register" && <label>Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>}
        <label>Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" /></label>
        <label>Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" /></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? "Please wait..." : (mode === "login" ? "Sign in" : "Register")}</button>
        <Link to="/">Back to storefront</Link>
      </form>
    </main>
  );
}

function Inventory({ products, reload }) {
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [type, setType] = useState("in");
  const adjust = async (event) => {
    event.preventDefault();
    await api("/inventory/adjust", { method: "POST", body: JSON.stringify({ productId: Number(productId), quantity: Number(quantity), type: type === "out" ? "OUT" : "IN" }) });
    reload();
  };
  return (
    <section>
      <h2>Inventory</h2>
      <form className="management-form" onSubmit={adjust}>
        <select value={productId} onChange={(event) => setProductId(event.target.value)} required>
          <option value="">Product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={type} onChange={(event) => setType(event.target.value)}><option value="in">Stock in</option><option value="out">Stock out</option></select>
        <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        <button type="submit">Adjust</button>
      </form>
      <div className="management-table">{products.map((p) => <div key={p.id}><span>{p.name}</span><span>{p.sku}</span><span>{p.stockQty ?? p.stock}</span></div>)}</div>
    </section>
  );
}

function Pos({ products, reload }) {
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [receipt, setReceipt] = useState(null);
  const sell = async (event) => {
    event.preventDefault();
    const sale = await api("/sales", { method: "POST", body: JSON.stringify({ type: "POS", items: [{ productId: Number(productId), quantity: Number(quantity) }] }) });
    setReceipt(sale);
    reload();
  };
  return (
    <section>
      <h2>Quick sale / POS</h2>
      <form className="management-form" onSubmit={sell}>
        <select value={productId} onChange={(event) => setProductId(event.target.value)} required>
          <option value="">Product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stockQty ?? p.stock})</option>)}
        </select>
        <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        <button type="submit">Checkout</button>
      </form>
      {receipt && <p>Sale #{receipt.id} · Total ${receipt.total.toFixed(2)} <button type="button" onClick={() => window.print()}>Print receipt</button></p>}
    </section>
  );
}

function Records({ resource, fields }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(Object.fromEntries(fields.map((field) => [field, ""])));
  const [error, setError] = useState("");
  const reload = () => api(`/${resource}`).then(setRows).catch(() => setRows([]));
  useEffect(reload, [resource]);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api(`/${resource}`, { method: "POST", body: JSON.stringify(Object.fromEntries(Object.entries(form).map(([k,v]) => [k, v]))) });
    } catch (failure) { setError(failure.message); return; }
    setForm(Object.fromEntries(fields.map((field) => [field, ""])));
    reload();
  };
  const edit = async (row) => {
    const values = { ...row };
    for (const field of fields) {
      const next = window.prompt(`Edit ${field}`, String(row[field] ?? ""));
      if (next === null) return;
      values[field] = next;
    }
    setError("");
    try { await api(`/${resource}/${row.id}`, { method: "PUT", body: JSON.stringify(values) }); reload(); }
    catch (failure) { setError(failure.message); }
  };
  const remove = async (row) => {
    if (!window.confirm(`Delete ${row.name || row.description || `#${row.id}`}?`)) return;
    setError("");
    try { await api(`/${resource}/${row.id}`, { method: "DELETE" }); reload(); }
    catch (failure) { setError(failure.message); }
  };
  return (
    <section>
      <h2>{resource[0].toUpperCase() + resource.slice(1)}</h2>
      {error && <p role="alert">{error}</p>}
      <form className="management-form" onSubmit={submit}>
        {fields.map((field) => <input key={field} placeholder={field} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} />)}
        <button type="submit">Add</button>
      </form>
      <div className="management-table">{rows.map((row) => <div key={row.id}>
        {fields.map((field) => <span key={field}>{row[field]}</span>)}
        <span className="record-actions"><button type="button" onClick={() => edit(row)}>Edit</button><button type="button" onClick={() => remove(row)}>Delete</button></span>
      </div>)}</div>
    </section>
  );
}

function Catalog({ products, reload }) {
  const [form, setForm] = useState({ name: "", sku: "", price: "", costPrice: "", stockQty: "", categoryId: "", imageUrl: "" });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const reloadCategories = () => api("/categories").then(setCategories).catch(() => setCategories([]));
  useEffect(reloadCategories, []);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try { await api("/products", { method: "POST", body: JSON.stringify({ ...form, price: Number(form.price), costPrice: Number(form.costPrice), stockQty: Number(form.stockQty), categoryId: Number(form.categoryId) }) }); }
    catch (failure) { setError(failure.message); return; }
    setForm({ name: "", sku: "", price: "", costPrice: "", stockQty: "", categoryId: "", imageUrl: "" });
    reload();
  };
  const editProduct = async (product) => {
    const name = window.prompt("Edit product name", product.name);
    if (name === null) return;
    const price = window.prompt("Edit price", String(product.price));
    if (price === null) return;
    try { await api(`/products/${product.id}`, { method: "PUT", body: JSON.stringify({ name, price: Number(price), sku: product.sku, costPrice: product.costPrice, stockQty: product.stockQty, imageUrl: product.imageUrl, categoryId: product.categoryId }) }); reload(); }
    catch (failure) { setError(failure.message); }
  };
  const removeProduct = async (product) => {
    if (!window.confirm(`Delete product ${product.name}?`)) return;
    try { await api(`/products/${product.id}`, { method: "DELETE" }); reload(); }
    catch (failure) { setError(failure.message); }
  };
  const editCategory = async (category) => {
    const name = window.prompt("Edit category name", category.name);
    if (name === null) return;
    try { await api(`/categories/${category.id}`, { method: "PUT", body: JSON.stringify({ name }) }); reloadCategories(); reload(); }
    catch (failure) { setError(failure.message); }
  };
  const removeCategory = async (category) => {
    if (!window.confirm(`Delete category ${category.name}?`)) return;
    try { await api(`/categories/${category.id}`, { method: "DELETE" }); reloadCategories(); reload(); }
    catch (failure) { setError(failure.message); }
  };
  return (
    <section>
      <h2>Catalog</h2>
      {error && <p role="alert">{error}</p>}
      <form className="management-form" onSubmit={submit}>
        {["name","sku","price","costPrice","stockQty","imageUrl"].map((field) => <input key={field} placeholder={field} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} />)}
        <select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} required>
          <option value="">Category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <button type="submit">Add product</button>
      </form>
      <h3>Categories</h3>
      <div className="management-table">{categories.map((category) => <div key={category.id}><span>{category.name}</span><span className="record-actions"><button type="button" onClick={() => editCategory(category)}>Edit</button><button type="button" onClick={() => removeCategory(category)}>Delete</button></span></div>)}</div>
      <h3>Products</h3>
      <div className="management-table">{products.map((p) => <div key={p.id}><span>{p.name}</span><span>{p.sku}</span><span>{p.stockQty}</span><span className="record-actions"><button type="button" onClick={() => editProduct(p)}>Edit</button><button type="button" onClick={() => removeProduct(p)}>Delete</button></span></div>)}</div>
    </section>
  );
}

function Purchases({ products }) {
  const [suppliers, setSuppliers] = useState([]);
  const [supplierId, setSupplierId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { api("/suppliers").then(setSuppliers).catch(() => setSuppliers([])); }, []);
  const submit = async (event) => {
    event.preventDefault();
    try {
      await api("/purchases", { method: "POST", body: JSON.stringify({ supplierId: Number(supplierId), items: [{ productId: Number(productId), quantity: Number(quantity), unitCost: Number(unitCost) }] }) });
      setMessage("Purchase recorded.");
    } catch (error) { setMessage(error.message); }
  };
  return <section><h2>Purchases</h2><form className="management-form" onSubmit={submit}>
    <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required><option value="">Supplier</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
    <select value={productId} onChange={(e) => setProductId(e.target.value)} required><option value="">Product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
    <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
    <input type="number" step="0.01" placeholder="unit cost" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} required />
    <button type="submit">Record purchase</button>
  </form><p>{message}</p></section>;
}

async function downloadCsv() {
  const token = localStorage.getItem("smartshop-token");
  const response = await fetch(`${API_URL}/reports/sales.csv`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error("Unable to download report");
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = "sales.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function Management() {
  const [user] = useState(() => JSON.parse(localStorage.getItem("smartshop-user") || "null"));
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const reload = () => {
    Promise.all([api("/products"), api("/inventory/low-stock"), api("/reports/summary")])
      .then(([allProducts, alerts, report]) => { setProducts(allProducts); setLowStock(alerts); setSummary(report); })
      .catch((failure) => setError(failure.message));
  };
  useEffect(reload, []);

  return (
    <main className="management-dashboard">
      <header><h1>Management</h1><span>{user?.name} · {user?.role}</span><Link to="/">Storefront</Link></header>
      <nav className="management-tabs">
        {["overview", "pos", "inventory", "catalog", "purchases", "suppliers", "customers", "expenses", "reports"].map((name) => <button key={name} className={tab === name ? "active" : ""} onClick={() => setTab(name)}>{name}</button>)}
        <button type="button" onClick={downloadCsv}>Sales CSV</button>
      </nav>
      {error && <p role="alert">{error}</p>}
      {tab === "overview" && <section className="management-stats">
        <article><strong>{summary ? `$${(summary.income ?? summary.sales ?? 0).toFixed(2)}` : "—"}</strong><span>Sales</span></article>
        <article><strong>{summary ? `$${summary.expenses.toFixed(2)}` : "—"}</strong><span>Expenses</span></article>
        <article><strong>{summary ? `$${summary.profit.toFixed(2)}` : "—"}</strong><span>Profit</span></article>
        <article><strong>{lowStock.length}</strong><span>Low stock alerts</span></article>
      </section>}
      {tab === "pos" && <Pos products={products} reload={reload} />}
      {tab === "inventory" && <Inventory products={products} reload={reload} />}
      {tab === "catalog" && <Catalog products={products} reload={reload} />}
      {tab === "purchases" && <Purchases products={products} />}
      {tab === "suppliers" && <Records resource="suppliers" fields={["name", "email", "phone", "address"]} />}
      {tab === "customers" && <Records resource="customers" fields={["name", "email", "phone", "address"]} />}
      {tab === "expenses" && <Records resource="expenses" fields={["description", "amount", "category"]} />}
      {tab === "reports" && <section><h2>Reports</h2><p>P&amp;L: {summary ? `$${summary.profit.toFixed(2)}` : "—"}</p><button type="button" onClick={downloadCsv}>Download sales CSV</button><button type="button" onClick={() => window.print()}>Print report</button></section>}
    </main>
  );
}
