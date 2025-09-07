const dotenv = require("dotenv");
dotenv.config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");
const bcrypt = require("bcryptjs");

const seed = async () => {
  await connectDB();

  const adminEmail = "admin@example.com";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashed = await bcrypt.hash("admin123", 10);
    admin = await User.create({ name: "Admin", email: adminEmail, password: hashed, role: "admin" });
    console.log("Admin created:", adminEmail, "password: admin123");
  } else {
    console.log("Admin exists:", adminEmail);
  }

  const existing = await Product.countDocuments();
  if (existing === 0) {
    const sample = [
      { name: "Classic T-Shirt", description: "Comfortable cotton t-shirt", price: 399, category: "clothes", images: [], stock: 100 },
      { name: "Noise-Cancelling Headphones", description: "High fidelity audio", price: 4999, category: "electronics", images: [], stock: 20 },
      { name: "Running Shoes", description: "Lightweight and durable", price: 1999, category: "shoes", images: [], stock: 50 },
    ];
    await Product.insertMany(sample);
    console.log("Sample products inserted");
  } else {
    console.log("Products already present");
  }

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
