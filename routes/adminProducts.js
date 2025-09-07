const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { protect, isAdmin } = require("../middleware/auth");

router.post("/", protect, isAdmin, async (req, res) => {
  try {
    const { name, description, price, category, images = [], stock = 0 } = req.body;
    const prod = await Product.create({ name, description, price, category, images, stock });
    res.status(201).json(prod);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", protect, isAdmin, async (req, res) => {
  try {
    const updates = req.body;
    const prod = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(prod);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", protect, isAdmin, async (req, res) => {
  try {
    const prod = await Product.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() }, { new: true });
    res.json({ message: "Product soft-deleted", product: prod });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/all/list", protect, isAdmin, async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
