
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  productId: Number,
  title: String,
  price: Number,
  thumbnail: String,
  quantity: Number,
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: "Placed",
    },
    paymentMethod: {
      type: String,
      default: "Cash on Delivery",
    },
    shippingAddress: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Order", orderSchema);
