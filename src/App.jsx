import { useState } from "react";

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

const products = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "Electronics",
    price: 129,
    oldPrice: 159,
    rating: 4.8,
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
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
  }
];

const categories = [
  { name: "Electronics", icon: Smartphone },
  { name: "Computers", icon: Laptop },
  { name: "Fashion", icon: Shirt },
  { name: "Accessories", icon: Watch }
];

function App() {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Add product to cart
  const addToCart = (product) => {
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
  };

  // Remove product from cart
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // Change quantity
  const changeQuantity = (id, amount) => {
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

  // Cart total
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">

      {/* Announcement */}
      <div className="announcement">
        Free shipping on orders over $100 | Shop Now
      </div>

      {/* Navbar */}
      <header className="navbar">

        <a href="#home" className="logo">
          SMART<span>SHOP.</span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#shop">Shop</a>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="nav-actions">

          <button
            aria-label="Search"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search />
          </button>

          <button
            aria-label="Wishlist"
            onClick={() => {
              setSelectedCategory("All");
              setSearch("");
              document.getElementById("shop")?.scrollIntoView({
                behavior: "smooth"
              });
            }}
          >
            <Heart />
            <span>{wishlist.length}</span>
          </button>

          <button aria-label="Account">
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

          <button className="mobile-menu" aria-label="Menu">
            <Menu />
          </button>

        </div>

      </header>

      {/* Search Bar */}
      {showSearch && (
        <div className="search-container">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button onClick={() => {
            setSearch("");
            setShowSearch(false);
          }}>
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

        <div className="benefit">
          <Truck />
          <div>
            <h4>Free Shipping</h4>
            <p>On orders over $100</p>
          </div>
        </div>

        <div className="benefit">
          <ShieldCheck />
          <div>
            <h4>Secure Payment</h4>
            <p>100% protected checkout</p>
          </div>
        </div>

        <div className="benefit">
          <Headphones />
          <div>
            <h4>24/7 Support</h4>
            <p>We are always here</p>
          </div>
        </div>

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
            onClick={() => setSelectedCategory("All")}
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
            <h2>Featured Products</h2>
          </div>

          <button
            className="view-all"
            onClick={() => {
              setSelectedCategory("All");
              setSearch("");
            }}
          >
            View All Products <ArrowRight size={17} />
          </button>
        </div>

        {/* Category Filter */}
        <div className="filter-buttons">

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

        <div className="product-grid">

          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (

              <article className="product-card" key={product.id}>

                <div className="product-image">

                  <img src={product.image} alt={product.name} />

                  <span className="discount-badge">
                    SALE
                  </span>

                  <button
                    className="wishlist-btn"
                    aria-label="Add to wishlist"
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

                  <h3>{product.name}</h3>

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
            <p className="no-products">
              No products found. Try another search.
            </p>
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
        </div>

        <form onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="Enter your email address"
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
        </div>

        <div className="footer-bottom">
          <p>© 2026 SmartShop. All rights reserved.</p>
          <p>Designed for smarter shopping.</p>
        </div>

      </footer>

      {/* Shopping Cart Panel */}
      {showCart && (
        <div className="cart-overlay">

          <div className="cart-panel">

            <div className="cart-header">
              <h2>
                Shopping Cart ({cartCount})
              </h2>

              <button onClick={() => setShowCart(false)}>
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
                          onClick={() => changeQuantity(item.id, -1)}
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                        >
                          <Plus size={14} />
                        </button>

                      </div>

                    </div>

                    <button
                      className="remove-cart"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                ))
              )}

            </div>

            <div className="cart-footer">

              <div className="cart-total">
                <span>Total:</span>
                <strong>${cartTotal.toFixed(2)}</strong>
              </div>

              <button
                className="checkout-btn"
                disabled={cart.length === 0}
              >
                Proceed to Checkout
              </button>

                         cd "C:\Downloads\smart shop\frontend"
              npm.cmd run dev   <button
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

export default App;