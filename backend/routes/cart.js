
import express from "express";
import Cart from "../models/Cart.js";

const router = express.Router();

// GET CART
router.get("/", async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      cart = await Cart.create({
        userId: req.user.id,
        items: [],
      });
    }

    res.json(cart);
  } catch {
    res.status(500).json({ message: "Unable to load cart" });
  }
});

// ADD TO CART
router.post("/add", async (req, res) => {
  try {
    const { productId, title, price, thumbnail } = req.body;

    if (!productId || !title || price == null) {
      return res.status(400).json({
        message: "Product details missing",
      });
    }

    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      cart = await Cart.create({
        userId: req.user.id,
        items: [],
      });
    }

    const existing = cart.items.find(
      (item) => item.productId === Number(productId)
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.items.push({
        productId: Number(productId),
        title,
        price: Number(price),
        thumbnail,
        quantity: 1,
      });
    }

    await cart.save();

    res.json({
      message: "Added to cart",
      cart,
    });
  } catch {
    res.status(500).json({ message: "Unable to add product" });
  }
});

// UPDATE QUANTITY
router.patch("/quantity/:productId", async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({
        message: "Quantity must be between 1 and 99",
      });
    }

    const cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (product) => product.productId === Number(req.params.productId)
    );

    if (!item) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    item.quantity = quantity;
    await cart.save();

    res.json(cart);
  } catch {
    res.status(500).json({ message: "Unable to update quantity" });
  }
});

// REMOVE ITEM
router.delete("/:productId", async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.productId !== Number(req.params.productId)
    );

    await cart.save();

    res.json({
      message: "Product removed",
      cart,
    });
  } catch {
    res.status(500).json({ message: "Unable to remove product" });
  }
});

export default router;
