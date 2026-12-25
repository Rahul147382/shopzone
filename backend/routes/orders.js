
import express from "express";
import axios from "axios";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

const router = express.Router();

// SEND ORDER CONFIRMATION EMAIL USING BREVO
async function sendOrderEmail(user, order) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "ShopZone";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration missing");
  }

  const productsHtml = order.items.map((item) => `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #ddd;">
        ${item.title}
      </td>
      <td style="padding:10px;border-bottom:1px solid #ddd;">
        ${item.quantity}
      </td>
      <td style="padding:10px;border-bottom:1px solid #ddd;">
        ₹${item.price * item.quantity}
      </td>
    </tr>
  `).join("");

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;color:#222;">
      <h2 style="color:#1558c9;">ShopZone</h2>

      <h2>Order Placed Successfully!</h2>

      <p>Hello ${user.name},</p>

      <p>
        Thank you for shopping with ShopZone.
        Your order has been placed successfully.
      </p>

      <h3>Order Details</h3>

      <p><b>Order ID:</b> ${order._id}</p>
      <p><b>Order Date:</b> ${new Date(order.createdAt).toLocaleString("en-IN")}</p>
      <p><b>Payment Method:</b> ${order.paymentMethod}</p>
      <p><b>Order Status:</b> ${order.status}</p>

      <table style="width:100%;border-collapse:collapse;text-align:left;">
        <thead>
          <tr style="background:#f2f2f2;">
            <th style="padding:10px;">Product</th>
            <th style="padding:10px;">Quantity</th>
            <th style="padding:10px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${productsHtml}
        </tbody>
      </table>

      <h3>Total Amount: ₹${order.totalAmount}</h3>

      <h3>Delivery Address</h3>
      <p>${order.shippingAddress}</p>

      <p>Thank you for choosing ShopZone!</p>
      <p>Happy Shopping!</p>
    </div>
  `;

  const textContent = `
Hello ${user.name},

Your order has been placed successfully!

Order ID: ${order._id}
Total Amount: ₹${order.totalAmount}
Payment Method: ${order.paymentMethod}
Order Status: ${order.status}
Delivery Address: ${order.shippingAddress}

Thank you for shopping with ShopZone!
  `;

  await axios.post(
    "https://api.brevo.com/v3/smtp/email",
    {
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [{ email: user.email, name: user.name }],
      subject: "Your ShopZone Order Has Been Placed!",
      htmlContent,
      textContent,
    },
    {
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        accept: "application/json",
      },
    }
  );
}

// GET MY ORDERS
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error("Get Orders Error:", error.message);

    res.status(500).json({
      message: "Unable to load orders",
    });
  }
});

// PLACE ORDER
router.post("/checkout", async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (
      !shippingAddress ||
      typeof shippingAddress !== "string" ||
      shippingAddress.trim().length < 5
    ) {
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

    // SEND CONFIRMATION EMAIL
    let emailSent = false;

    try {
      const user = await User.findById(req.user.id);

      if (!user || !user.email) {
        throw new Error("Customer email not found");
      }

      await sendOrderEmail(user, order);
      emailSent = true;

      console.log("Order confirmation email sent:", user.email);
    } catch (emailError) {
      console.error(
        "Order Email Error:",
        emailError.response?.data || emailError.message
      );
    }

    res.status(201).json({
      message: "Order placed successfully",
      emailSent,
      order,
    });
  } catch (error) {
    console.error("Checkout Error:", error.message);

    res.status(500).json({
      message: "Unable to place order",
    });
  }
});

export default router;
