// routes/orders.js
const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, isAdmin } = require("../middleware/auth");

router.post("/", protect, async (req, res) => {
  try {
    const { items = [], shipping } = req.body;
    if (!items.length) return res.status(400).json({ message: "No items in order" });

    const populatedItems = [];
    let total = 0;
    for (const it of items) {
      const prod = await Product.findById(it.productId);
      if (!prod || prod.isDeleted) return res.status(400).json({ message: `Product ${it.productId} not available` });
      const qty = Number(it.quantity) || 1;
      populatedItems.push({ productId: prod._id, name: prod.name, price: prod.price, quantity: qty, image: prod.images?.[0] || "" });
      total += prod.price * qty;
    }

    const deliveryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const order = await Order.create({ user: req.user.id, items: populatedItems, shipping, total, deliveryDate });
    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/all", protect, isAdmin, async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/cancel", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // admin can cancel anytime, user only before delivery date and if owner
    if (req.user.role !== "admin") {
      if (!order.user.equals(req.user.id)) return res.status(403).json({ message: "Not your order" });
      const now = new Date();
      if (order.deliveryDate && now > new Date(order.deliveryDate)) {
        return res.status(400).json({ message: "Cannot cancel after delivery date" });
      }
    }

    order.status = "Cancelled";
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/status", protect, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
