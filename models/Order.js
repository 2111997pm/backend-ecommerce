// models/Order.js
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  name: String,
  price: Number,
  quantity: Number,
  image: String,
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  items: [orderItemSchema],
  shipping: {
    name: String,
    address: String,
    city: String,
    pin: String,
  },
  total: Number,
  status: { type: String, enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"], default: "Pending" },
  createdAt: { type: Date, default: Date.now },
  deliveryDate: { type: Date }, // computed when placing order
});

module.exports = mongoose.model("Order", orderSchema);
