import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import "./App.css";
import Management, { Login } from "./Management.jsx";

import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  ArrowRight,
  Star,
  Truck,
  ShieldCheck,
  Headphones,
  Smartphone,
  Laptop,
  Watch,
  Shirt,
  Sparkles,
  X,
  Trash2,
  Plus,
  Minus
} from "lucide-react";

const fallbackProducts = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "Electronics",
    price: 129,
    oldPrice: 159,
    rating: 4.8,
    stock: 18,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
  },
  {
    id: 2,
    name: "Modern Smart Watch",
    category: "Accessories",
    price: 89,
    oldPrice: 120,
    rating: 4.9,
    stock: 12,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
  },
  {
    id: 3,
    name: "Minimalist Sneakers",
    category: "Fashion",
    price: 75,
    oldPrice: 95,
    rating: 4.7,
    stock: 26,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
  },
  {
    id: 4,
    name: "Modern Backpack",
    category: "Accessories",
    price: 59,
    oldPrice: 79,
    rating: 4.6,
    stock: 9,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
  },
  {
    id: 5,
    name: "Ultra-thin Everyday Laptop",
    category: "Computers",
    price: 799,
    oldPrice: 949,
    rating: 4.8,
    stock: 7,
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600"
  },
  {
    id: 6,
    name: "Noise-cancelling Earbuds",
    category: "Electronics",
    price: 99,
    oldPrice: 129,
    rating: 4.7,
    stock: 31,
    image:
      "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600"
  },
  {
    id: 7,
    name: "Everyday Cotton Hoodie",
    category: "Fashion",
    price: 49,
    oldPrice: 65,
    rating: 4.6,
    stock: 22,
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600"
  },
  {
    id: 8,
    name: "Minimal Leather Wallet",
    category: "Accessories",
    price: 39,
    oldPrice: 52,
    rating: 4.5,
    stock: 14,
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600"
  }
];

const categories = [
  { name: "Electronics", icon: Smartphone },
  { name: "Computers", icon: Laptop },
  { name: "Fashion", icon: Shirt },
  { name: "Accessories", icon: Watch }
];

const managementMenu = [
  {
    title: "Suppliers",
    pages: [
      ["suppliers/index", "Supplier list"],
      ["suppliers/add", "Add supplier"],
      ["suppliers/edit", "Edit supplier"]
    ]
  },
  {
    title: "Customers",
    pages: [
      ["customers/index", "Customer list"],
      ["customers/add", "Add customer"],
      ["customers/view", "View customer"]
    ]
  },
  {
    title: "Purchases",
    pages: [
      ["purchases/index", "Purchase list"],
      ["purchases/create", "Create purchase"],
      ["purchases/details", "Purchase details"]
    ]
  },
  {
    title: "Sales",
    pages: [
      ["sales/index", "Sales list"],
      ["sales/create", "Create sale"],
      ["sales/details", "Sale details"],
      ["sales/invoice", "Invoice"]
    ]
  },
  {
    title: "Expenses",
    pages: [
      ["expenses/index", "Expense list"],
      ["expenses/add", "Add expense"]
    ]
  },
  {
    title: "Accounting",
    pages: [
      ["accounting/income", "Income"],
      ["accounting/expenses", "Accounting expenses"],
      ["accounting/profit_loss", "Profit & loss"],
      ["accounting/transactions", "Transactions"]
    ]
  },
  {
    title: "Reports",
    pages: [
      ["reports/sales_report", "Sales report"],
      ["reports/stock_report", "Stock report"],
      ["reports/purchase_report", "Purchase report"],
      ["reports/financial_report", "Financial report"]
    ]
  }
];

const managementPages = Object.fromEntries(
  managementMenu.flatMap((group) =>
    group.pages.map(([slug, label]) => [slug, { label, group: group.title }])
  )
);

const CART_STORAGE_KEY = "smartshop-cart";
const WISHLIST_STORAGE_KEY = "smartshop-wishlist";
const ORDER_STORAGE_KEY = "smartshop-active-order";
const FREE_SHIPPING_THRESHOLD = 100;
const DELIVERY_STAGES = [
  "Order confirmed",
  "Packed",
  "Out for delivery",
  "Delivered",
];

const DELIVERY_STAGE_MINUTES = [0, 1, 3, 5];

function getTimestamp() {
  return Date.now();
}

function readStoredArray(key) {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedValue = window.localStorage.getItem(key);
    if (!storedValue) {
      return [];
    }

    const parsedValue = JSON.parse(storedValue);
    if (Array.isArray(parsedValue)) {
      return parsedValue;
    }

    console.error(`Saved state for ${key} is not a list.`);
  } catch (error) {
    console.error(`Unable to load saved state for ${key}.`, error);
  }

  return [];
}

function loadCart() {
  return readStoredArray(CART_STORAGE_KEY).flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return [];
    }
    return [{ ...item, quantity: item.quantity }];
  });
}

function loadWishlist() {
  return readStoredArray(WISHLIST_STORAGE_KEY)
    .map((item) =>
      item && typeof item === "object"
        ? fallbackProducts.find((product) => product.id === item.id)
        : undefined
    )
    .filter(Boolean);
}

function loadActiveOrder() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storedValue = window.localStorage.getItem(ORDER_STORAGE_KEY);
    if (!storedValue) {
      return null;
    }

    const parsedValue = JSON.parse(storedValue);
    return parsedValue && typeof parsedValue.id === "string"
      ? parsedValue
      : null;
  } catch (error) {
    console.error("Unable to load the active order.", error);
    return null;
  }
}

function getDeliveryStage(createdAt, now = Date.now()) {
  const elapsedMinutes = (now - createdAt) / 60000;

  if (elapsedMinutes >= DELIVERY_STAGE_MINUTES[3]) {
    return 3;
  }

  if (elapsedMinutes >= DELIVERY_STAGE_MINUTES[2]) {
    return 2;
  }

  if (elapsedMinutes >= DELIVERY_STAGE_MINUTES[1]) {
    return 1;
  }

  return 0;
}

function Storefront() {
  const [storeProducts, setStoreProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [cart, setCart] = useState(loadCart);
  const [wishlist, setWishlist] = useState(loadWishlist);
  const [signedInUser, setSignedInUser] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem("smartshop-user") || "null"); } catch { return null; }
  });
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showSearch, setShowSearch] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [checkoutNotice, setCheckoutNotice] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState(loadActiveOrder);
  const [now, setNow] = useState(getTimestamp);
  const [showAccount, setShowAccount] = useState(false);
  const [servicePanel, setServicePanel] = useState(null);
  const [managementMenuOpen, setManagementMenuOpen] = useState(false);
  const [managementPage, setManagementPage] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return hash.startsWith("management/") ? hash.slice("management/".length) : null;
  });

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001/api"}/products`)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load products");
        return response.json();
      })
      .then((items) => setStoreProducts(items.map((item) => ({
        ...item,
        category: item.category?.name || "Uncategorized",
        stock: item.stockQty,
        image: item.imageUrl,
      }))))
      .catch((error) => setProductsError(error.message))
      .finally(() => setProductsLoading(false));
  }, []);

  useEffect(() => {
    const syncManagementPage = () => {
      const hash = window.location.hash.replace("#", "");
      setManagementPage(
        hash.startsWith("management/") ? hash.slice("management/".length) : null
      );
    };

    window.addEventListener("hashchange", syncManagementPage);
    return () => window.removeEventListener("hashchange", syncManagementPage);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(getTimestamp()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Unable to save the shopping cart.", error);
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (error) {
      console.error("Unable to save the wishlist.", error);
    }
  }, [wishlist]);

  useEffect(() => {
    if (!showCart && !showAccount && !servicePanel && !managementPage) {
      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setShowCart(false);
        setShowAccount(false);
        setServicePanel(null);
        if (managementPage) {
          window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
          setManagementPage(null);
        }
      }
    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showCart, showAccount, servicePanel, managementPage]);

  // Add product to cart
  const addToCart = (product) => {
    setCheckoutNotice("");
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previousCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
    setShowCart(true);
  };

  // Remove product from cart
  const removeFromCart = (id) => {
    setCheckoutNotice("");
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // Change quantity
  const changeQuantity = (id, amount) => {
    setCheckoutNotice("");
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Wishlist
  const toggleWishlist = (product) => {
    setWishlist((previousWishlist) =>
      previousWishlist.some((item) => item.id === product.id)
        ? previousWishlist.filter((item) => item.id !== product.id)
        : [...previousWishlist, product]
    );
  };

  const handleNewsletterSubmit = (event) => {
    event.preventDefault();
    setNewsletterMessage(
        "Thanks for your interest! Newsletter sign-up is not connected in this demo."
    );
    event.currentTarget.reset();
  };

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderHistory, setOrderHistory] = useState([]);

  useEffect(() => {
    const token = window.localStorage.getItem("smartshop-token");
    if (!token) return;
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001/api"}/orders/mine`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setOrderHistory)
      .catch(() => setOrderHistory([]));
  }, [activeOrder, showAccount]);

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      setCheckoutNotice("Add at least one item before placing an order.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    setCheckoutLoading(true);
    setCheckoutNotice("");
    try {
      const token = window.localStorage.getItem("smartshop-token");
      if (!token) throw new Error("Please sign in before placing an order.");
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001/api"}/sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: "ONLINE",
          paymentMethod: "Cash on delivery",
          items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to place order");
      const timestamp = getTimestamp();
      const order = { id: `SS-${result.id}`, createdAt: timestamp, customer: { name: formData.get("name"), phone: formData.get("phone"), address: formData.get("address"), city: formData.get("city") }, items: cart, subtotal: cartTotal, paymentMethod: "Cash on delivery" };
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
      setActiveOrder(order);
      setCart([]);
      setCheckoutOpen(false);
      setCheckoutNotice(`Order ${order.id} confirmed.`);
      setNow(getTimestamp());
    } catch (error) {
      setCheckoutNotice(error.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Cart total
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shippingProgress = Math.min(
    (cartTotal / FREE_SHIPPING_THRESHOLD) * 100,
    100
  );
  const amountUntilFreeShipping = Math.max(
    FREE_SHIPPING_THRESHOLD - cartTotal,
    0
  );
  const hasFreeShipping = cartTotal >= FREE_SHIPPING_THRESHOLD;
  const deliveryStage =
    activeOrder ? getDeliveryStage(activeOrder.createdAt, now) : null;

  // Search and category filtering
  const filteredProducts = storeProducts
    .filter((product) => {
      const searchableText = `${product.name} ${product.category}`.toLowerCase();
      const matchesSearch = searchableText.includes(search.trim().toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;
      const matchesWishlist =
        !showWishlist ||
        wishlist.some((item) => item.id === product.id);

      return matchesSearch && matchesCategory && matchesWishlist;
    })
    .sort((first, second) => {
      if (sortBy === "price-low") {
        return first.price - second.price;
      }

      if (sortBy === "price-high") {
        return second.price - first.price;
      }

      if (sortBy === "rating") {
        return second.rating - first.rating;
      }

      return first.id - second.id;
    });

  const interests = cart.length > 0 ? cart : wishlist;
  const interestCategories = new Set(interests.map((item) => item.category));
  const recommendedProducts = storeProducts
    .filter(
      (product) =>
        !cart.some((item) => item.id === product.id) &&
        !wishlist.some((item) => item.id === product.id)
    )
    .sort((first, second) => {
      const firstMatches = interestCategories.has(first.category) ? 1 : 0;
      const secondMatches = interestCategories.has(second.category) ? 1 : 0;

      return secondMatches - firstMatches || second.rating - first.rating;
    })
    .slice(0, 2);

  return (
    <div className="app">

      {/* Announcement */}
      <div className="announcement">
        Free shipping on orders over $100 |{" "}
        <a
          href="https://www.google.com/search?q=SmartShop+shopping+deals"
          target="_blank"
          rel="noopener noreferrer"
        >
          Shop Now
        </a>
      </div>

      {/* Navbar */}
      <header className="navbar">

        <a href="#home" className="logo">
          SMART<span>SHOP.</span>
        </a>

        <nav
          className={`nav-links${mobileMenuOpen ? " is-open" : ""}`}
          id="primary-navigation"
        >
          <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
          <a href="#shop" onClick={() => setMobileMenuOpen(false)}>Shop</a>
          <a href="#categories" onClick={() => setMobileMenuOpen(false)}>Categories</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
          <div className="management-menu">
            <button
              type="button"
              className="management-menu-trigger"
              aria-expanded={managementMenuOpen}
              onClick={() => setManagementMenuOpen((open) => !open)}
            >
              Management
            </button>
            {managementMenuOpen && (
              <div className="management-menu-content">
                {managementMenu.map((group) => (
                  <div className="management-menu-group" key={group.title}>
                    <strong>{group.title}</strong>
                    {group.pages.map(([slug, label]) => (
                      <button
                        type="button"
                        key={slug}
                        onClick={() => {
                          window.location.hash = `management/${slug}`;
                          setManagementMenuOpen(false);
                          setMobileMenuOpen(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          <a
            className="phone-link"
            href="tel:+251921795644"
            aria-label="Call +251921795644"
          >
            +251 921 795 644
          </a>

          <button
            aria-label="Search"
            aria-expanded={showSearch}
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search />
          </button>

          <button
            aria-label={showWishlist ? "Show all products" : "Show wishlist"}
            aria-pressed={showWishlist}
            onClick={() => {
              setShowWishlist((previousValue) => !previousValue);
              setSelectedCategory("All");
              setSearch("");
              document.getElementById("shop")?.scrollIntoView({
                behavior: "smooth"
              });
            }}
          >
            <Heart fill={showWishlist ? "currentColor" : "none"} />
            <span>{wishlist.length}</span>
          </button>

          <button
            aria-label={signedInUser ? "Open account menu" : "Sign in"}
            aria-expanded={showAccount}
            onClick={() => {
              setShowAccount(true);
            }}
          >
            <User />
          </button>

          <button
            className="cart-btn"
            aria-label="Shopping cart"
            onClick={() => setShowCart(true)}
          >
            <ShoppingBag />
            <span>{cartCount}</span>
          </button>

          <button
            className="mobile-menu"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>

        </div>

      </header>

      {managementPage && managementPages[managementPage] && (
        <div
          className="management-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
              setManagementPage(null);
            }
          }}
        >
          <section
            className="management-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="management-panel-title"
          >
            <div className="management-panel-header">
              <div>
                <span>{managementPages[managementPage].group}</span>
                <h2 id="management-panel-title">
                  {managementPages[managementPage].label}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close management page"
                onClick={() => {
                  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
                  setManagementPage(null);
                }}
              >
                <X />
              </button>
            </div>
            <div className="management-page-placeholder">
              <strong>{managementPages[managementPage].label}</strong>
              <p>
                React page placeholder for <code>{managementPage}.php</code>.
                Connect this view to your inventory or backend data next.
              </p>
            </div>
          </section>
        </div>
      )}

      {showAccount && (
        <div
          className="account-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowAccount(false);
            }
          }}
        >
          <section
            className="account-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-title"
          >
            <div className="account-header">
              <div>
                <span className="eyebrow">SMARTSHOP ACCOUNT</span>
                <h2 id="account-title">
                  {signedInUser ? "Your account" : "Welcome back"}
                </h2>
              </div>
              <button
                aria-label="Close account"
                onClick={() => setShowAccount(false)}
              >
                <X />
              </button>
            </div>

            {signedInUser ? (
              <div className="account-session">
                <p>Signed in as</p>
                <strong>{signedInUser.name}</strong>
                <span>{signedInUser.email}</span>
                <div className="order-history">
                  <h3>Order history</h3>
                  {orderHistory.length ? orderHistory.map((order) => (
                    <p key={order.id}>Order #{order.id} · ${Number(order.total).toFixed(2)}</p>
                  )) : <p>No orders yet.</p>}
                </div>
                <button className="logout-btn" onClick={() => {
                  localStorage.removeItem("smartshop-token");
                  localStorage.removeItem("smartshop-user");
                  setSignedInUser(null);
                  setOrderHistory([]);
                }}>Log out</button>
              </div>
            ) : (
              <div className="account-session">
                <p>Sign in to view your profile and order history.</p>
                <Link className="logout-btn" to="/login" onClick={() => setShowAccount(false)}>Sign in or register</Link>
              </div>
            )}
          </section>
        </div>
      )}

      {servicePanel && (
        <div
          className="service-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setServicePanel(null);
            }
          }}
        >
          <section
            className="service-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-panel-title"
          >
            <div className="service-panel-header">
              <h2 id="service-panel-title">
                {servicePanel === "payment" ? "Payment security" : "Help center"}
              </h2>
              <button
                aria-label="Close information panel"
                onClick={() => setServicePanel(null)}
              >
                <X />
              </button>
            </div>

            {servicePanel === "payment" ? (
              <div className="service-panel-content">
                <ShieldCheck size={32} />
                <p>
                  This storefront is a frontend demo. It does not collect card
                  details or process payments.
                </p>
                <p>
                  A payment provider and secure server integration are required
                  before real checkout can be enabled.
                </p>
              </div>
            ) : (
              <div className="service-panel-content help-faq">
                <p>
                  Self-service help is available anytime. Live-agent support
                  has not been connected yet.
                </p>
                <details>
                  <summary>How do I get free shipping?</summary>
                  <p>
                    Add at least $100 in products to your cart. The cart shows
                    your progress and whether shipping is free.
                  </p>
                </details>
                <details>
                  <summary>Can I pay for an order here?</summary>
                  <p>
                    Not yet. This demo does not accept or process payments.
                  </p>
                </details>
                <details>
                  <summary>Will my cart and wishlist be saved?</summary>
                  <p>
                    They are saved in this browser on this device. They are not
                    synced to an online account.
                  </p>
                </details>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Search Bar */}
      {showSearch && (
        <div className="search-container">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />

          <button
            aria-label="Clear search and close"
            onClick={() => {
              setSearch("");
              setShowSearch(false);
            }}
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Hero */}
      <section className="hero" id="home">

        <div className="hero-content">

          <div className="hero-label">
            <Sparkles size={16} />
            THE FUTURE OF ONLINE SHOPPING
          </div>

          <h1>
            Discover Your
            <br />
            <span>Perfect Style.</span>
          </h1>

          <p>
            Experience smarter shopping with premium products,
            amazing deals and a seamless shopping experience.
          </p>

          <div className="hero-buttons">

            <a href="#shop" className="primary-btn">
              Explore Collection <ArrowRight size={18} />
            </a>

            <a href="#categories" className="secondary-btn">
              View Categories
            </a>

          </div>

          <div className="hero-stats">

            <div>
              <h3>10K+</h3>
              <span>Happy Customers</span>
            </div>

            <div>
              <h3>500+</h3>
              <span>Products</span>
            </div>

            <div>
              <h3>4.9/5</h3>
              <span>Customer Rating</span>
            </div>

          </div>

        </div>

        <div className="hero-image">

          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
            alt="Modern shopping collection"
          />

          <div className="floating-card">
            <span>✨ Special Offer</span>
            <h3>Up to 40% OFF</h3>
            <p>On selected collections</p>
          </div>

        </div>

      </section>

      {/* Benefits */}
      <section className="benefits">

        <button
          className="benefit benefit-action"
          onClick={() => setShowCart(true)}
          aria-label="View cart and free shipping progress"
        >
          <Truck aria-hidden="true" />
          <div>
            <h4>Free Shipping</h4>
            <p>
              {hasFreeShipping
                ? "Free shipping unlocked!"
                : `$${amountUntilFreeShipping.toFixed(2)} away from free shipping`}
            </p>
            <span
              className="shipping-progress"
              role="progressbar"
              aria-label="Free shipping progress"
              aria-valuemin={0}
              aria-valuemax={FREE_SHIPPING_THRESHOLD}
              aria-valuenow={Math.min(cartTotal, FREE_SHIPPING_THRESHOLD)}
            >
              <span style={{ width: `${shippingProgress}%` }} />
            </span>
          </div>
        </button>

        <button
          className="benefit benefit-action"
          onClick={() => setServicePanel("payment")}
          aria-haspopup="dialog"
        >
          <ShieldCheck aria-hidden="true" />
          <div>
            <h4>Payment Security</h4>
            <p>View payment information</p>
          </div>
        </button>

        <button
          className="benefit benefit-action"
          onClick={() => setServicePanel("support")}
          aria-haspopup="dialog"
        >
          <Headphones aria-hidden="true" />
          <div>
            <h4>24/7 Support</h4>
            <p>Open self-service help</p>
          </div>
        </button>

      </section>

      {/* Categories */}
      <section className="section" id="categories">

        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE COLLECTIONS</span>
            <h2>Shop By Category</h2>
          </div>

          <button
            className="view-all"
            onClick={() => {
              setShowWishlist(false);
              setSelectedCategory("All");
            }}
          >
            View All <ArrowRight size={17} />
          </button>
        </div>

        <div className="category-grid">

          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                className="category-card"
                key={category.name}
                onClick={() => {
                  setShowWishlist(false);
                  setSelectedCategory(category.name);
                  document.getElementById("shop")?.scrollIntoView({
                    behavior: "smooth"
                  });
                }}
              >
                <div className="category-icon">
                  <Icon size={30} />
                </div>

                <h3>{category.name}</h3>

                <ArrowRight size={18} />
              </button>
            );
          })}

        </div>

      </section>

      {/* Products */}
      <section className="section products-section" id="shop">

        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>{showWishlist ? "Your Wishlist" : "Featured Products"}</h2>
          </div>

          <button
            className="view-all"
            onClick={() => {
              setShowWishlist(false);
              setSelectedCategory("All");
              setSearch("");
              setSortBy("featured");
            }}
          >
            View All Products <ArrowRight size={17} />
          </button>
        </div>

        {/* Category Filter */}
        <div className="product-controls">
          <div
            className="filter-buttons"
            role="group"
            aria-label="Filter products by category"
          >
            <button
              className={selectedCategory === "All" ? "active" : ""}
              onClick={() => setSelectedCategory("All")}
            >
              All
            </button>

            {categories.map((category) => (
              <button
                key={category.name}
                className={
                  selectedCategory === category.name ? "active" : ""
                }
                onClick={() => setSelectedCategory(category.name)}
              >
                {category.name}
              </button>
            ))}
          </div>

          <label className="sort-control">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>

        <div className="product-grid">

          {productsLoading ? (
            <p className="api-status">Loading products...</p>
          ) : productsError ? (
            <p className="api-status" role="alert">{productsError}</p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (

              <article className="product-card" key={product.id}>

                <div className="product-image">

                  <img src={product.image} alt={product.name} />

                  <span className="discount-badge">
                    SALE
                  </span>

                  <button
                    className="wishlist-btn"
                    aria-label={
                      wishlist.some((item) => item.id === product.id)
                        ? `Remove ${product.name} from wishlist`
                        : `Add ${product.name} to wishlist`
                    }
                    aria-pressed={wishlist.some(
                      (item) => item.id === product.id
                    )}
                    onClick={() => toggleWishlist(product)}
                  >
                    <Heart
                      size={19}
                      fill={
                        wishlist.some((item) => item.id === product.id)
                          ? "red"
                          : "none"
                      }
                      color={
                        wishlist.some((item) => item.id === product.id)
                          ? "red"
                          : "currentColor"
                      }
                    />
                  </button>

                </div>

                <div className="product-info">

                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3>
                    <Link className="product-title-link" to={`/products/${product.id}`}>
                      {product.name}
                    </Link>
                  </h3>

                  <div className="rating">
                    <Star size={15} fill="#f5a623" color="#f5a623" />
                    <span>{product.rating}</span>
                  </div>

                  <div className="product-bottom">

                    <div className="price">
                      <strong>${product.price}</strong>
                      <del>${product.oldPrice}</del>
                    </div>
                    <button
                     className="add-cart"
  aria-label="Add to cart"
  onClick={() => addToCart(product)}
>
  <ShoppingBag size={19} />
  <span>Add to Cart</span>
</button>

                  </div>

                </div>

              </article>

            ))
          ) : (
            <div className="empty-products">
              <p>
                {showWishlist && wishlist.length === 0
                  ? "Your wishlist is empty. Save products with the heart button."
                  : "No products found. Try another search or filter."}
              </p>
              {showWishlist && wishlist.length === 0 && (
                <button
                  className="view-all"
                  onClick={() => setShowWishlist(false)}
                >
                  Browse products <ArrowRight size={17} />
                </button>
              )}
            </div>
          )}

        </div>

      </section>

      {/* Newsletter */}
      <section className="newsletter" id="contact">

        <div>
          <span className="eyebrow">STAY UPDATED</span>
          <h2>Get the Latest Deals</h2>
          <p>
            Subscribe to receive special offers and new arrivals.
          </p>
          {newsletterMessage && (
            <p className="newsletter-message" role="status">
              {newsletterMessage}
            </p>
          )}
        </div>

        <form onSubmit={handleNewsletterSubmit}>
          <input
            type="email"
            placeholder="Enter your email address"
            aria-label="Email address"
            required
          />

          <button type="submit">
            Subscribe
          </button>
        </form>
      </section>

      {/* Footer */}
      <footer className="footer" id="about">

        <div>
          <a href="#home" className="logo">
            SMART<span>SHOP.</span>
          </a>

          <p>
            Your destination for smarter shopping.
            Quality products, better prices and a better experience.
          </p>
          <a className="footer-phone" href="tel:+251921795644">
            Call us: +251 921 795 644
          </a>
        </div>

        <div className="footer-bottom">
          <p>© 2026 SmartShop. All rights reserved.</p>
          <p>Designed for smarter shopping.</p>
        </div>

      </footer>

      {/* Shopping Cart Panel */}
      {showCart && (
        <div
          className="cart-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowCart(false);
            }
          }}
        >

          <div
            className="cart-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >

            <div className="cart-header">
              <h2 id="cart-title">
                Shopping Cart ({cartCount})
              </h2>

              <button
                aria-label="Close shopping cart"
                onClick={() => setShowCart(false)}
              >
                <X />
              </button>
            </div>

            <div className="cart-items">

              {cart.length === 0 ? (
                <p className="empty-cart">
                  Your shopping cart is empty.
                </p>
              ) : (
                cart.map((item) => (

                  <div className="cart-item" key={item.id}>

                    <img src={item.image} alt={item.name} />

                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <strong>${item.price}</strong>

                      <div className="quantity-controls">

                        <button
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() => changeQuantity(item.id, -1)}
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() => changeQuantity(item.id, 1)}
                        >
                          <Plus size={14} />
                        </button>

                      </div>

                    </div>

                    <button
                      className="remove-cart"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                ))
              )}

              {recommendedProducts.length > 0 && (
                <section className="cart-recommendations">
                  <h3>You might also like</h3>
                  {recommendedProducts.map((product) => (
                    <article
                      className="cart-recommendation"
                      key={product.id}
                    >
                      <img src={product.image} alt="" />
                      <div>
                        <h4>{product.name}</h4>
                        <p>${product.price}</p>
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        aria-label={`Add ${product.name} to cart`}
                      >
                        Add
                      </button>
                    </article>
                  ))}
                </section>
              )}

            </div>

            <div className="cart-footer">

              <div className="cart-shipping-status" role="status">
                <p>
                  {hasFreeShipping
                    ? "Your cart qualifies for free shipping."
                    : `Add $${amountUntilFreeShipping.toFixed(2)} more to unlock free shipping.`}
                </p>
                <span
                  className="shipping-progress"
                  role="progressbar"
                  aria-label="Free shipping progress"
                  aria-valuemin={0}
                  aria-valuemax={FREE_SHIPPING_THRESHOLD}
                  aria-valuenow={Math.min(cartTotal, FREE_SHIPPING_THRESHOLD)}
                >
                  <span style={{ width: `${shippingProgress}%` }} />
                </span>
              </div>

              <div className="cart-total">
                <span>Subtotal:</span>
                <strong>${cartTotal.toFixed(2)}</strong>
              </div>
              <div className="cart-total">
                <span>Shipping:</span>
                <strong>
                  {hasFreeShipping ? "Free" : "Not calculated in demo"}
                </strong>
              </div>

              {!checkoutOpen ? (
                <button
                  className="checkout-btn"
                  disabled={cart.length === 0}
                  onClick={() => {
                    setCheckoutNotice("");
                    setCheckoutOpen(true);
                  }}
                >
                  Proceed to Checkout
                </button>
              ) : (
                <form className="checkout-form" onSubmit={handlePlaceOrder}>
                  <h3>Delivery details</h3>
                  <label>
                    Full name
                    <input name="name" required autoComplete="name" />
                  </label>
                  <label>
                    Phone number
                    <input name="phone" type="tel" required autoComplete="tel" />
                  </label>
                  <label>
                    Delivery address
                    <input name="address" required autoComplete="street-address" />
                  </label>
                  <label>
                    City
                    <input name="city" required autoComplete="address-level2" />
                  </label>
                  <p className="payment-method">
                    Payment: <strong>Cash on delivery</strong>
                  </p>
                  <button className="checkout-btn" type="submit" disabled={checkoutLoading}>
                    {checkoutLoading ? "Placing order..." : "Place Order"}
                  </button>
                  <button
                    className="checkout-cancel"
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                  >
                    Cancel
                  </button>
                </form>
              )}
              {checkoutNotice && (
                <p className="checkout-notice" role="status">
                  {checkoutNotice}
                </p>
              )}
              {orderHistory.length > 0 && (
                <div className="order-history">
                  <h3>Recent orders</h3>
                  {orderHistory.slice(0, 3).map((order) => (
                    <p key={order.id}>Order #{order.id} · ${Number(order.total).toFixed(2)}</p>
                  ))}
                </div>
              )}
              {activeOrder && deliveryStage !== null && (
                <section className="delivery-tracker" aria-label="Delivery process">
                  <div className="delivery-tracker-heading">
                    <Truck size={18} />
                    <strong>
                      {deliveryStage === DELIVERY_STAGES.length - 1
                        ? `Order ${activeOrder.id} completed`
                        : `Tracking order ${activeOrder.id}`}
                    </strong>
                  </div>
                  <ol>
                    {DELIVERY_STAGES.map((stage, index) => (
                      <li
                        key={stage}
                        className={
                          index < deliveryStage
                            ? "complete"
                            : index === deliveryStage
                              ? "current"
                              : ""
                        }
                      >
                        <span aria-hidden="true">
                          {index < deliveryStage ? "✓" : index + 1}
                        </span>
                        <div>
                          <strong>{stage}</strong>
                          {index === deliveryStage && (
                            <small>
                              {deliveryStage === DELIVERY_STAGES.length - 1
                                ? "Completed"
                                : "In progress"}
                            </small>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <button
                className="continue-shopping"
                onClick={() => setShowCart(false)}
              >
                Continue Shopping
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001/api"}/products/${id}`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Product not found")))
      .then((item) => setProduct({
        ...item,
        category: item.category?.name || "Uncategorized",
        stock: item.stockQty,
        image: item.imageUrl,
      }))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main className="product-detail-page"><p>Loading product...</p></main>;
  if (!product) {
    return <Navigate to="/" replace />;
  }

  const maximumQuantity = product.stock ?? 0;

  return (
    <main className="product-detail-page">
      <nav className="product-detail-nav" aria-label="Breadcrumb">
        <Link to="/">SMARTSHOP.</Link>
        <span>/</span>
        <span>{product.category}</span>
      </nav>
      <section className="product-detail">
        <div className="product-detail-gallery">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="product-detail-content">
          <span className="product-detail-category">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="product-detail-rating">
            <Star size={18} fill="#f5a623" color="#f5a623" />
            <strong>{product.rating}</strong>
            <span>Customer reviews</span>
          </div>
          <div className="product-detail-price">
            <strong>${product.price}</strong>
            <del>${product.oldPrice}</del>
          </div>
          <p className="product-detail-description">
            Premium quality, carefully selected for reliable everyday use.
          </p>
          <p className="product-stock">
            {maximumQuantity > 0 ? `${maximumQuantity} in stock` : "Out of stock"}
          </p>
          <div className="product-detail-actions">
            <div className="detail-quantity" aria-label="Quantity selector">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              >
                <Minus size={16} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= maximumQuantity}
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(maximumQuantity, current + 1)
                  )
                }
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              className="detail-add-cart"
              type="button"
              disabled={maximumQuantity === 0}
              onClick={() => {
                const stored = (() => {
                  try { return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]"); } catch { return []; }
                })();
                const existing = stored.find((item) => item.id === product.id);
                const next = existing
                  ? stored.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
                  : [...stored, { ...product, quantity }];
                localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
              }}
            >
              <ShoppingBag size={18} />
              Add to Cart
            </button>
          </div>
        </div>
      </section>
      <section className="product-reviews">
        <h2>Reviews</h2>
        <article>
          <strong>Verified customer</strong>
          <p>Great quality and exactly as described. Shipping was fast.</p>
        </article>
        <article>
          <strong>Verified customer</strong>
          <p>Good value and a polished experience from purchase to delivery.</p>
        </article>
      </section>
    </main>
  );
}

function App() {
  const [managementUser, setManagementUser] = useState(() =>
    JSON.parse(window.localStorage.getItem("smartshop-user") || "null")
  );

  return (
    <Routes>
      <Route path="/" element={<Storefront />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route
        path="/login"
        element={managementUser ? <Navigate to="/management" replace /> : <Login onLogin={setManagementUser} />}
      />
      <Route
        path="/management"
        element={
          managementUser && ["admin", "manager", "cashier"].includes(managementUser.role)
            ? <Management />
            : <Navigate to="/login" replace />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;