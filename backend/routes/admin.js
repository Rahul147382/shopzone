
import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = express.Router();

// DASHBOARD
router.get("/dashboard", async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments({
      role: "customer",
    });

    const salesResult = await Order.aggregate([
      {
        $match: {
          status: { $ne: "Cancelled" },
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalSales = salesResult[0]?.totalSales || 0;

    res.json({
      totalProducts,
      totalOrders,
      totalCustomers,
      totalSales,
    });
  } catch (error) {
    console.error("Dashboard Error:", error.message);
    res.status(500).json({
      message: "Unable to load dashboard",
    });
  }
});

// GET ALL PRODUCTS
router.get("/products", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: "Unable to load products",
    });
  }
});

// ADD PRODUCT
router.post("/products", async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      category,
      thumbnail,
      images,
      rating,
      stock,
    } = req.body;

    if (
      !title ||
      !category ||
      price === undefined ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        message: "Please enter valid product details",
      });
    }

    const lastProduct = await Product.findOne()
      .sort({ productId: -1 })
      .select("productId");

    const productId = lastProduct
      ? lastProduct.productId + 1
      : 100001;

    const product = await Product.create({
      productId,
      title,
      description,
      price: Number(price),
      category,
      thumbnail: thumbnail || "",
      images: Array.isArray(images) ? images : [],
      rating: Number(rating) || 0,
      stock: Number(stock) || 0,
    });

    res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    console.error("Add Product Error:", error.message);
    res.status(500).json({
      message: "Unable to add product",
    });
  }
});

// UPDATE PRODUCT
router.put("/products/:id", async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      category,
      thumbnail,
      images,
      rating,
      stock,
    } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (
      !title ||
      !category ||
      price === undefined ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        message: "Please enter valid product details",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description: description || "",
        price: Number(price),
        category,
        thumbnail: thumbnail || "",
        images: Array.isArray(images) ? images : [],
        rating: Number(rating) || 0,
        stock: Number(stock) || 0,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error.message);
    res.status(500).json({
      message: "Unable to update product",
    });
  }
});

// DELETE PRODUCT
router.delete("/products/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error.message);
    res.status(500).json({
      message: "Unable to delete product",
    });
  }
});

// GET ALL ORDERS
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Unable to load orders",
    });
  }
});

// UPDATE ORDER STATUS
router.patch("/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Placed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update order status",
    });
  }
});

// GET ALL CUSTOMERS
router.get("/customers", async (req, res) => {
  try {
    const customers = await User.find({
      role: "customer",
    })
      .select("name email createdAt")
      .sort({ createdAt: -1 });

    res.json(customers);
  } catch (error) {
    res.status(500).json({
      message: "Unable to load customers",
    });
  }
});

export default router;
