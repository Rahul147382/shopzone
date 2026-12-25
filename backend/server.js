
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import wishlistRoutes from "./routes/wishlist.js";
import orderRoutes from "./routes/orders.js";

import authMiddleware from "./middleware/auth.js";
import adminMiddleware from "./middleware/admin.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/cart", authMiddleware, cartRoutes);
app.use("/api/wishlist", authMiddleware, wishlistRoutes);
app.use("/api/orders", authMiddleware, orderRoutes);

// ADMIN ROUTES
import adminRoutes from "./routes/admin.js";

app.use(
  "/api/admin",
  authMiddleware,
  adminMiddleware,
  adminRoutes
);

// HOME
app.get("/", (req, res) => {
  res.send("ShopZone Backend Running");
});

// SERVER
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });
