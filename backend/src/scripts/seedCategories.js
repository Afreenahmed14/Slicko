require("dotenv").config();
const connectDatabase = require("../config/database");
const Category = require("../modules/categories/category.model");
const categories = [
  ["Men's Clothing","mens-clothing","category"],
  ["Women's Clothing","womens-clothing","category"],
  ["Kids' & Baby","kids-baby","category"],
  ["Watches","watches","category"],
  ["Footwear & Shoes","footwear-shoes","category"],
  ["Bags & Luggage","bags-luggage","category"],
  ["Beauty","beauty","category"],
  ["Home And Living","home-and-living","category"],
  ["BabyShop","babyshop","category"],
  ["GenZ","genz","collection"],
  ["Luxe","luxe","collection"],
  ["WinterWear","winterwear","category"],
  ["Night Maxi","night-maxi","subcategory"],
  ["Sleepwear","sleepwear","subcategory"],
  ["Longwear","longwear","subcategory"],
  ["New Arrivals","new-arrivals","collection"],
  ["Bottomswear","bottomswear","subcategory"],
  ["Maternity","maternity","category"],
  ["Kids Winter Wear","kids-winter-wear","category"]
];
(async () => {
  try {
    await connectDatabase();
    for (let i = 0; i < categories.length; i++) {
      const [name, slug, type] = categories[i];
      await Category.updateOne({ slug }, { $set: { name, type, sortOrder: i + 1, isActive: true } }, { upsert: true });
    }
    console.log(`Seeded ${categories.length} SLICKO categories/collections.`);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
