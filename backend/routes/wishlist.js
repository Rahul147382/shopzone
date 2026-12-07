
import express from "express";
import Wishlist from "../models/Wishlist.js";

const router = express.Router();

// GET WISHLIST
router.get("/", async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user.id,
        items: [],
      });
    }

    res.json(wishlist);
  } catch {
    res.status(500).json({ message: "Unable to load wishlist" });
  }
});

// ADD TO WISHLIST
router.post("/add", async (req, res) => {
  try {
    const { productId, title, price, thumbnail } = req.body;

    if (!productId || !title || price == null) {
      return res.status(400).json({
        message: "Product details missing",
      });
    }

    let wishlist = await Wishlist.findOne({ userId: req.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user.id,
        items: [],
      });
    }

    const exists = wishlist.items.some(
      (item) => item.productId === Number(productId)
    );

    if (!exists) {
      wishlist.items.push({
        productId: Number(productId),
        title,
        price: Number(price),
        thumbnail,
      });
    }

    await wishlist.save();

    res.json({
      message: "Added to wishlist",
      wishlist,
    });
  } catch {
    res.status(500).json({ message: "Unable to add to wishlist" });
  }
});

// REMOVE ITEM
router.delete("/:productId", async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user.id });

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    wishlist.items = wishlist.items.filter(
      (item) => item.productId !== Number(req.params.productId)
    );

    await wishlist.save();

    res.json({
      message: "Removed from wishlist",
      wishlist,
    });
  } catch {
    res.status(500).json({ message: "Unable to remove item" });
  }
});

export default router;
