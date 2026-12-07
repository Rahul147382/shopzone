
import express from "express";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";

const router = express.Router();

// GET MY ORDERS
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch {
    res.status(500).json({ message: "Unable to load orders" });
  }
});

// PLACE ORDER
router.post("/checkout", async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress || shippingAddress.trim().length < 5) {
      return res.status(400).json({
        message: "Please enter a valid delivery address",
      });
    }

    const cart = await Cart.findOne({
      userId: req.user.id,
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    const items = cart.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      price: item.price,
      thumbnail: item.thumbnail,
      quantity: item.quantity,
    }));

    const totalAmount = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      userId: req.user.id,
      items,
      totalAmount,
      shippingAddress: shippingAddress.trim(),
      paymentMethod: "Cash on Delivery",
      status: "Placed",
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch {
    res.status(500).json({ message: "Unable to place order" });
  }
});

export default router;
