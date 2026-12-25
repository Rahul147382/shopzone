import React, { useEffect, useState } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate,
} from "react-router-dom";
import axios from "axios";
import Admin from "./Admin";
import "./App.css";

const API = "https://shopzone-y3am.onrender.com/api/auth";
const PRODUCT_API = "https://dummyjson.com/products";
const CART_API = "https://shopzone-y3am.onrender.com/api/cart";
const WISHLIST_API = "https://shopzone-y3am.onrender.com/api/wishlist";
const ORDERS_API = "https://shopzone-y3am.onrender.com/api/orders";

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("shopzoneUser")) || null;
  } catch {
    return null;
  }
}

function getToken() {
  return localStorage.getItem("shopzoneToken");
}

function authRequest() {
  return {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  };
}

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        ShopZone<span>.</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/cart">Cart</NavLink>
        <NavLink to="/wishlist">Wishlist</NavLink>
        <NavLink to="/orders">My Orders</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        <NavLink to="/account">Account</NavLink>
        <button className="nav-logout" onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <h2>ShopZone<span>.</span></h2>
      <p>Discover products. Shop smarter.</p>
      <p>© {new Date().getFullYear()} ShopZone</p>
    </footer>
  );
}

function Home() {
  return (
    <div>
      <section className="hero">
        <div className="hero-text">
          <p className="lime-text">YOUR NEXT FAVORITE STORE</p>
          <h1>
            Feel Every
            <br />
            <span>Shopping Moment.</span>
          </h1>
          <p>
            Discover amazing products, explore new collections,
            and enjoy a smarter shopping experience with ShopZone.
          </p>
          <Link to="/products">
            <button className="primary-btn">Explore Products →</button>
          </Link>
        </div>

        <div className="hero-art">
          <p className="lime-text">SHOPZONE COLLECTION</p>
          <h2>Find Your<br />Next Favorite.</h2>
          <div className="art-line blue-line"></div>
          <div className="art-line lime-line"></div>
          <div className="art-circle"></div>
        </div>
      </section>

      <section className="container">
        <h2 className="section-title">
          Why <span>ShopZone?</span>
        </h2>
        <div className="products-grid">
          <div className="product-card feature-card">
            <h3>Quality Products</h3>
            <p>Explore products from different categories.</p>
          </div>
          <div className="product-card feature-card">
            <h3>Easy Shopping</h3>
            <p>Find products with simple search and filters.</p>
          </div>
          <div className="product-card feature-card">
            <h3>Shopping Cart</h3>
            <p>Save products and manage your shopping cart.</p>
          </div>
          <div className="product-card feature-card">
            <h3>Wishlist & Orders</h3>
            <p>Save favorite products and track your orders.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// PRODUCTS
function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [rating, setRating] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await axios.get(`${PRODUCT_API}?limit=100`);
        setProducts(response.data.products);

        const categoryResponse = await axios.get(
          "https://dummyjson.com/products/category-list"
        );
        setCategories(categoryResponse.data);
      } catch {
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  async function addToCart(product) {
    try {
      await axios.post(
        `${CART_API}/add`,
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
        },
        authRequest()
      );

      setMessage(`${product.title} added to cart!`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to add to cart");
    }
  }

  async function addToWishlist(product) {
    try {
      await axios.post(
        `${WISHLIST_API}/add`,
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
        },
        authRequest()
      );

      setMessage(`${product.title} added to wishlist!`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to add to wishlist");
    }
  }

  let filteredProducts = products.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "all" || product.category === category;

    const matchesRating =
      rating === "all" || product.rating >= Number(rating);

    return matchesSearch && matchesCategory && matchesRating;
  });

  if (sort === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  if (sort === "rating") {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  }

  return (
    <div className="products-container">
      <h1 className="section-title">
        Explore <span>Products</span>
      </h1>

      <div className="filter-box">
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item.replaceAll("-", " ").toUpperCase()}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Default Sorting</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="rating">Highest Rating</option>
        </select>

        <select value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value="all">All Ratings</option>
          <option value="3">3+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>
      </div>

      {message && <p className="success-message">{message}</p>}
      {loading && <h3>Loading Products...</h3>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <img src={product.thumbnail} alt={product.title} />
              <h3>{product.title}</h3>
              <p>{product.category}</p>
              <p className="price">${product.price}</p>
              <p>⭐ {product.rating}</p>

              <button onClick={() => setSelectedProduct(product)}>
                View Details
              </button>

              <button onClick={() => addToCart(product)}>
                🛒 Add to Cart
              </button>

              <button onClick={() => addToWishlist(product)}>
                ♡ Wishlist
              </button>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <h3>No products found.</h3>
      )}

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedProduct(null)}>
              ✕
            </button>

            <img
              src={selectedProduct.thumbnail}
              alt={selectedProduct.title}
              className="modal-image"
            />

            <h2>{selectedProduct.title}</h2>
            <p>{selectedProduct.description}</p>
            <p className="price">${selectedProduct.price}</p>
            <p>⭐ Rating: {selectedProduct.rating}</p>
            <p>Category: {selectedProduct.category}</p>
            <p>Stock: {selectedProduct.stock}</p>

            <button onClick={() => addToCart(selectedProduct)}>
              🛒 Add to Cart
            </button>

            <button onClick={() => addToWishlist(selectedProduct)}>
              ♡ Wishlist
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// CART
function Cart() {
  const [cart, setCart] = useState({ items: [] });
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadCart() {
    try {
      const response = await axios.get(CART_API, authRequest());
      setCart(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load cart");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function updateQuantity(productId, quantity) {
    try {
      const response = await axios.patch(
        `${CART_API}/quantity/${productId}`,
        { quantity },
        authRequest()
      );

      setCart(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update quantity");
    }
  }

  async function removeItem(productId) {
    try {
      const response = await axios.delete(
        `${CART_API}/${productId}`,
        authRequest()
      );

      setCart(response.data.cart);
      setMessage("Product removed from cart");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove product");
    }
  }

  async function checkout(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await axios.post(
        `${ORDERS_API}/checkout`,
        { shippingAddress: address },
        authRequest()
      );

      setCart({ items: [] });
      setAddress("");
      setMessage(response.data.message || "Order placed successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    }
  }

  const total = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (loading) return <div className="page-container"><h2>Loading Cart...</h2></div>;

  return (
    <div className="page-container">
      <section className="content-card">
        <h1>Shopping <span>Cart</span></h1>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        {cart.items.length === 0 ? (
          <>
            <h3>Your cart is empty.</h3>
            <Link to="/products"><button>Explore Products</button></Link>
          </>
        ) : (
          <>
            {cart.items.map((item) => (
              <div className="shopping-item" key={item.productId}>
                <img src={item.thumbnail} alt={item.title} />
                <div>
                  <h3>{item.title}</h3>
                  <p>${item.price}</p>
                  <div className="quantity-controls">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= 99}
                    >
                      +
                    </button>
                  </div>
                  <p>Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>
                  <button onClick={() => removeItem(item.productId)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <h2 className="cart-total">Total: ${total.toFixed(2)}</h2>

            <form onSubmit={checkout} className="checkout-form">
              <h2>Checkout</h2>
              <textarea
                placeholder="Enter your complete delivery address"
                rows="4"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <p>Payment Method: Cash on Delivery</p>
              <button type="submit">Place Order</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

// WISHLIST
function Wishlist() {
  const [wishlist, setWishlist] = useState({ items: [] });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadWishlist() {
    try {
      const response = await axios.get(WISHLIST_API, authRequest());
      setWishlist(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load wishlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWishlist();
  }, []);

  async function removeItem(productId) {
    try {
      const response = await axios.delete(
        `${WISHLIST_API}/${productId}`,
        authRequest()
      );

      setWishlist(response.data.wishlist);
      setMessage("Product removed from wishlist");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove product");
    }
  }

  async function addToCart(item) {
    try {
      await axios.post(
        `${CART_API}/add`,
        item,
        authRequest()
      );

      setMessage(`${item.title} added to cart`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add to cart");
    }
  }

  if (loading) return <div className="page-container"><h2>Loading Wishlist...</h2></div>;

  return (
    <div className="page-container">
      <section className="content-card">
        <h1>My <span>Wishlist</span></h1>
        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        {wishlist.items.length === 0 ? (
          <>
            <h3>Your wishlist is empty.</h3>
            <Link to="/products"><button>Explore Products</button></Link>
          </>
        ) : (
          wishlist.items.map((item) => (
            <div className="shopping-item" key={item.productId}>
              <img src={item.thumbnail} alt={item.title} />
              <div>
                <h3>{item.title}</h3>
                <p className="price">${item.price}</p>
                <button onClick={() => addToCart(item)}>Add to Cart</button>
                <button onClick={() => removeItem(item.productId)}>Remove</button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

// MY ORDERS
function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await axios.get(ORDERS_API, authRequest());
        setOrders(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load orders");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) return <div className="page-container"><h2>Loading Orders...</h2></div>;

  return (
    <div className="page-container">
      <section className="content-card">
        <h1>My <span>Orders</span></h1>
        {error && <p className="error-message">{error}</p>}

        {orders.length === 0 ? (
          <>
            <h3>You have no orders yet.</h3>
            <Link to="/products"><button>Start Shopping</button></Link>
          </>
        ) : (
          orders.map((order) => (
            <div className="order-card" key={order._id}>
              <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
              <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
              <p>Status: <span className="lime-text">{order.status}</span></p>
              <p>Payment: {order.paymentMethod}</p>
              <p>Delivery Address: {order.shippingAddress}</p>

              {order.items.map((item, index) => (
                <div className="order-item" key={`${item.productId}-${index}`}>
                  <img src={item.thumbnail} alt={item.title} />
                  <div>
                    <p>{item.title}</p>
                    <p>Qty: {item.quantity}</p>
                    <p>${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}

              <h3>Total: ${order.totalAmount.toFixed(2)}</h3>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

// ABOUT
function About() {
  return (
    <div className="page-container">
      <section className="content-card">
        <h1>About <span>ShopZone</span></h1>
        <p>
          ShopZone is a modern product listing website created to make
          product discovery easy and enjoyable.
        </p>
        <p>
          Users can explore products, search by name, filter categories,
          sort prices, view ratings, manage their cart and wishlist,
          and place orders.
        </p>
        <p>
          Our goal is to provide a simple and user-friendly shopping
          experience with a clean and modern design.
        </p>
      </section>
    </div>
  );
}

// CONTACT
function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [success, setSuccess] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setSuccess("Thank you! Your message has been submitted.");

    setForm({
      name: "",
      email: "",
      message: "",
    });
  }

  return (
    <div className="page-container">
      <section className="content-card">
        <h1>Contact <span>Us</span></h1>
        <p>Have a question? Send us a message.</p>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Your Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            type="email"
            placeholder="Your Email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <textarea
            rows="5"
            placeholder="Your Message"
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />

          <button type="submit">Send Message</button>
          {success && <p className="success-message">{success}</p>}
        </form>
      </section>
    </div>
  );
}

// ACCOUNT
function Account({ user, onLogout }) {
  return (
    <div className="page-container">
      <section className="content-card">
        <h1>My Account</h1>
        <h2 className="lime-text">Welcome, {user.name}</h2>
        <p>Email: {user.email}</p>
        <button onClick={onLogout}>Logout</button>
      </section>
    </div>
  );
}

// LOGIN
function Login({ onLogin }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/login`, {
        email,
        password,
      });

      localStorage.setItem("shopzoneUser", JSON.stringify(response.data.user));
      localStorage.setItem("shopzoneToken", response.data.token);

      onLogin(response.data.user);

      navigate(
        response.data.user.role === "admin" ? "/admin" : "/"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome Back</h1>
        <p>Login to your ShopZone account.</p>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email Address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="show-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div className="forgot-link">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-bottom">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}

// SIGNUP
function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API}/signup`, {
        name,
        email,
        password,
      });

      setSuccess(response.data.message || "Signup successful!");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p>Join ShopZone and explore products.</p>

        <form onSubmit={handleSignup}>
          <input
            placeholder="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email Address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password (minimum 8 characters)"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="show-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="auth-bottom">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

// FORGOT PASSWORD
function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendOTP(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/forgot-password`, { email });
      setOtpSent(true);
      setMessage(response.data.message || "OTP sent to your email.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API}/reset-password`, {
        email,
        otp,
        newPassword,
      });

      setMessage(response.data.message || "Password reset successful.");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Password reset failed. Please check OTP."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Forgot Password</h1>
        <p>Enter your registered email to receive OTP.</p>

        {!otpSent ? (
          <form onSubmit={sendOTP}>
            <input
              type="email"
              placeholder="Registered Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword}>
            <input type="email" value={email} readOnly />

            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="New Password (minimum 8 characters)"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type="button"
                className="show-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setOtpSent(false);
                setOtp("");
                setNewPassword("");
                setMessage("");
                setError("");
              }}
            >
              Resend OTP
            </button>
          </form>
        )}

        <p className="auth-bottom">
          <Link to="/login">← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

// MAIN APP
function App() {
  const [user, setUser] = useState(getUser);

  function logout() {
    localStorage.removeItem("shopzoneUser");
    localStorage.removeItem("shopzoneToken");
    setUser(null);
  }

  return (
    <HashRouter>
      {!user ? (
        <Routes>
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/admin"
            element={<Navigate to="/login" replace />}
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : user.role === "admin" ? (
        <Routes>
          <Route path="/admin" element={<Admin />} />
          <Route
            path="*"
            element={<Navigate to="/admin" replace />}
          />
        </Routes>
      ) : (
        <>
          <Navbar user={user} onLogout={logout} />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="/account"
              element={<Account user={user} onLogout={logout} />}
            />
            <Route
              path="/admin"
              element={<Navigate to="/" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Footer />
        </>
      )}
    </HashRouter>
  );
}

export default App;