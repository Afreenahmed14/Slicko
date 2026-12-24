require("dotenv").config();
const mongoose = require("mongoose");
const connectDatabase = require("../config/database");
const Product = require("../modules/customers/products/product.model");
const Category = require("../modules/categories/category.model");
const User = require("../modules/users/user.model");

async function seedProducts() {
  await connectDatabase();
  const seller = await User.findOne({ role: { $in: ["seller", "admin"] }, isActive: true });
  if (!seller) throw new Error("Create or activate a seller/admin account before seeding products.");

  const categories = await Category.find({ isActive: true, type: "category" }).sort({ sortOrder: 1 });
  if (!categories.length) throw new Error("Seed categories before seeding products.");

  const samples = [
    { name: "Everyday Structured Tote", brand: "Mira & Co", description: "A versatile everyday tote bag.", price: 2599, compareAtPrice: 3299, stock: 25, sku: "SLK-BAG-001", categoryName: "Bags & Luggage", tags: ["bag", "tote", "everyday"] },
    { name: "Classic Cotton T-Shirt", brand: "Northline", description: "A comfortable cotton T-shirt for everyday wear.", price: 799, compareAtPrice: 999, stock: 50, sku: "SLK-APP-001", categoryName: "Men's Clothing", tags: ["tshirt", "cotton", "casual"] },
    { name: "Minimal Everyday Sneakers", brand: "Stride", description: "Minimal sneakers designed for daily use.", price: 2199, compareAtPrice: 2799, stock: 18, sku: "SLK-FOO-001", categoryName: "Footwear & Shoes", tags: ["sneakers", "shoes"] }
  ];

  for (const sample of samples) {
    const category = categories.find(item => item.name.toLowerCase() === sample.categoryName.toLowerCase())
      || categories[0];
    const slug = `${sample.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    await Product.updateOne(
      { sku: sample.sku },
      { $setOnInsert: { ...sample, category: category._id, seller: seller._id, slug, images: [], isActive: true } },
      { upsert: true }
    );
  }

  console.log("Sample products seeded. Upload real product images through the seller product API.");
  await mongoose.disconnect();
}

seedProducts().catch(async error => {
  console.error("Product seeding failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
