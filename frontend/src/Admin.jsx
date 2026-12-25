
import React, { useEffect, useState } from "react";

const ADMIN_API = "https://shopzone-y3am.onrender.com/api/admin";

export default function Admin() {
  const [page, setPage] = useState("dashboard");
  const [dashboard, setDashboard] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    thumbnail: "",
    rating: "0",
    stock: "0",
  });

  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("shopzoneToken");

  const request = async (path, options = {}) => {
    const response = await fetch(`${ADMIN_API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  };

  const loadDashboard = async () => {
    const data = await request("/dashboard");
    setDashboard(data);
  };

  const loadProducts = async () => {
    const data = await request("/products");
    setProducts(data);
  };

  const loadOrders = async () => {
    const data = await request("/orders");
    setOrders(data);
  };

  const loadCustomers = async () => {
    const data = await request("/customers");
    setCustomers(data);
  };

  const loadPage = async () => {
    setLoading(true);
    setMessage("");

    try {
      if (page === "dashboard") await loadDashboard();
      if (page === "products") await loadProducts();
      if (page === "orders") await loadOrders();
      if (page === "customers") await loadCustomers();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage();
  }, [page]);

  const updateForm = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        rating: Number(form.rating),
        stock: Number(form.stock),
      };

      if (editingId) {
        await request(`/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("Product updated successfully");
      } else {
        await request("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("Product added successfully");
      }

      resetForm();
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editProduct = (product) => {
    setEditingId(product._id);
    setForm({
      title: product.title || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      category: product.category || "",
      thumbnail: product.thumbnail || "",
      rating: String(product.rating ?? 0),
      stock: String(product.stock ?? 0),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      price: "",
      category: "",
      thumbnail: "",
      rating: "0",
      stock: "0",
    });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await request(`/products/${id}`, {
        method: "DELETE",
      });

      setMessage("Product deleted successfully");
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await request(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setMessage("Order status updated");
      await loadOrders();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("shopzoneUser");
    localStorage.removeItem("shopzoneToken");
    window.location.hash = "#/login";
    window.location.reload();
  };

  const money = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "6px",
    marginBottom: "14px",
    border: "1px solid #333",
    borderRadius: "8px",
    background: "#151515",
    color: "white",
    boxSizing: "border-box",
  };

  const buttonStyle = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    background: "#d4ff24",
    color: "#080808",
    fontWeight: "bold",
    cursor: "pointer",
  };

  const statusOptions = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#08090c",
        color: "white",
        fontFamily: "Arial, sans-serif",
        display: "flex",
      }}
    >
      <aside
        style={{
          width: "220px",
          background: "#111318",
          padding: "24px 16px",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <h2 style={{ color: "#d4ff24" }}>ShopZone</h2>
        <p style={{ color: "#888", fontSize: "12px" }}>
          ADMIN PANEL
        </p>

        {[
          ["dashboard", "Dashboard"],
          ["products", "Products"],
          ["orders", "Orders"],
          ["customers", "Customers"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPage(key)}
            style={{
              display: "block",
              width: "100%",
              padding: "13px",
              margin: "8px 0",
              textAlign: "left",
              border: "none",
              borderRadius: "8px",
              background: page === key ? "#d4ff24" : "#20232b",
              color: page === key ? "#080808" : "white",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {label}
          </button>
        ))}

        <button
          onClick={logout}
          style={{
            ...buttonStyle,
            marginTop: "35px",
            width: "100%",
            background: "#e5484d",
            color: "white",
          }}
        >
          Logout
        </button>
      </aside>

      <main style={{ padding: "28px", flex: 1, minWidth: 0 }}>
        <h1 style={{ marginTop: 0 }}>
          {page === "dashboard"
            ? "Dashboard"
            : page === "products"
            ? "Product Management"
            : page === "orders"
            ? "Order Management"
            : "Customers"}
        </h1>

        {message && (
          <p
            style={{
              padding: "12px",
              background: "#20232b",
              borderRadius: "8px",
            }}
          >
            {message}
          </p>
        )}

        {loading && <p>Loading...</p>}

        {!loading && page === "dashboard" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(180px,1fr))",
              gap: "16px",
            }}
          >
            {[
              ["Total Products", dashboard.totalProducts],
              ["Total Orders", dashboard.totalOrders],
              ["Total Customers", dashboard.totalCustomers],
              ["Total Sales", money(dashboard.totalSales)],
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  padding: "24px",
                  borderRadius: "12px",
                  background: "#171a21",
                }}
              >
                <p style={{ color: "#aaa" }}>{label}</p>
                <h2 style={{ color: "#d4ff24" }}>
                  {value ?? 0}
                </h2>
              </div>
            ))}
          </div>
        )}

        {!loading && page === "products" && (
          <>
            <form
              onSubmit={saveProduct}
              style={{
                maxWidth: "650px",
                background: "#171a21",
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "25px",
              }}
            >
              <h2>
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>

              <label>Product Name</label>
              <input
                name="title"
                value={form.title}
                onChange={updateForm}
                style={inputStyle}
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={updateForm}
                style={inputStyle}
              />

              <label>Price</label>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={updateForm}
                style={inputStyle}
                required
              />

              <label>Category</label>
              <input
                name="category"
                value={form.category}
                onChange={updateForm}
                style={inputStyle}
                required
              />

              <label>Image URL</label>
              <input
                name="thumbnail"
                value={form.thumbnail}
                onChange={updateForm}
                style={inputStyle}
              />

              <label>Rating (0 to 5)</label>
              <input
                name="rating"
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={updateForm}
                style={inputStyle}
              />

              <label>Stock</label>
              <input
                name="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={updateForm}
                style={inputStyle}
              />

              <button type="submit" style={buttonStyle}>
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    ...buttonStyle,
                    marginLeft: "10px",
                    background: "#444",
                    color: "white",
                  }}
                >
                  Cancel
                </button>
              )}
            </form>

            <h2>All Products ({products.length})</h2>

            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "600px",
                }}
              >
                <thead>
                  <tr style={{ background: "#171a21" }}>
                    <th style={{ padding: "12px" }}>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product._id}
                      style={{ borderBottom: "1px solid #292d36" }}
                    >
                      <td style={{ padding: "12px" }}>
                        <div style={{ display: "flex", gap: "10px" }}>
                          {product.thumbnail && (
                            <img
                              src={product.thumbnail}
                              alt=""
                              width="45"
                              height="45"
                              style={{ objectFit: "cover" }}
                            />
                          )}
                          <div>
                            <strong>{product.title}</strong>
                            <p style={{ color: "#999", margin: "4px 0" }}>
                              {product.category}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td>{money(product.price)}</td>
                      <td>{product.stock}</td>

                      <td>
                        <button
                          onClick={() => editProduct(product)}
                          style={buttonStyle}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteProduct(product._id)}
                          style={{
                            ...buttonStyle,
                            marginLeft: "6px",
                            background: "#e5484d",
                            color: "white",
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loading && page === "orders" && (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: "750px",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr style={{ background: "#171a21" }}>
                  <th style={{ padding: "12px" }}>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    style={{ borderBottom: "1px solid #292d36" }}
                  >
                    <td style={{ padding: "12px" }}>
                      {order._id.slice(-8)}
                      <p style={{ color: "#999" }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>

                    <td>
                      {order.userId?.name || "Unknown"}
                      <p style={{ color: "#999" }}>
                        {order.userId?.email || ""}
                      </p>
                    </td>

                    <td>{money(order.totalAmount)}</td>
                    <td>{order.paymentMethod}</td>

                    <td>
                      <select
                        value={order.status}
                        onChange={(event) =>
                          updateOrderStatus(
                            order._id,
                            event.target.value
                          )
                        }
                        style={{
                          padding: "8px",
                          background: "#20232b",
                          color: "white",
                          borderRadius: "6px",
                        }}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {orders.length === 0 && <p>No orders found.</p>}
          </div>
        )}

        {!loading && page === "customers" && (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "500px",
              }}
            >
              <thead>
                <tr style={{ background: "#171a21" }}>
                  <th style={{ padding: "12px" }}>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer._id}
                    style={{ borderBottom: "1px solid #292d36" }}
                  >
                    <td style={{ padding: "12px" }}>
                      {customer.name}
                    </td>
                    <td>{customer.email}</td>
                    <td>
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {customers.length === 0 && <p>No customers found.</p>}
          </div>
        )}
      </main>
    </div>
  );
}
