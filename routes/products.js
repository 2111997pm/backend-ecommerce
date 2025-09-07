const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// GET /api/products
// supports ?q=&category=&price_min=&price_max=&sort=price_asc|price_desc|new&page=&limit=
router.get("/", async (req, res) => {
  try {
    const { q, category, price_min, price_max, sort, page = 1, limit = 20 } = req.query;
    const query = { isDeleted: false };

    if (q) query.$text = { $search: q };
    if (category) query.category = category;
    if (price_min || price_max) {
      query.price = {};
      if (price_min) query.price.$gte = Number(price_min);
      if (price_max) query.price.$lte = Number(price_max);
    }

    let mongoQuery = Product.find(query);
    // sort
    if (sort === "price_asc") mongoQuery = mongoQuery.sort({ price: 1 });
    else if (sort === "price_desc") mongoQuery = mongoQuery.sort({ price: -1 });
    else mongoQuery = mongoQuery.sort({ createdAt: -1 });

    const skip = (Number(page) - 1) * Number(limit);
    const results = await mongoQuery.skip(skip).limit(Number(limit));
    const total = await Product.countDocuments(query);
    res.json({ data: results, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p || p.isDeleted) return res.status(404).json({ message: "Product not found" });
    res.json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
