// /**
//  * SLICKO bulk catalogue importer.
//  * Standalone helper; does not edit backend source files.
//  *
//  * Run from the backend directory:
//  *   node ../slicko_bulk_catalog_kit/seedCatalog.js
//  *
//  * Put exactly one product image per SKU in:
//  *   ../slicko_bulk_catalog_kit/product-images/
//  * Example:
//  *   SLK-MENS-001.jpg
//  *
//  * Uses the existing backend models and Cloudinary config.
//  * Existing products with matching SKU are skipped (safe to rerun).
//  */
// const fs = require("fs");
// const path = require("path");

// const BACKEND_DIR = path.resolve(__dirname, "../backend");

// // Resolve packages from backend/node_modules because this script lives beside
// // the backend folder, not inside it.
// require(require.resolve("dotenv", { paths: [BACKEND_DIR] })).config({
//   path: path.join(BACKEND_DIR, ".env")
// });

// const backendRequire = (relativePath) => require(path.join(BACKEND_DIR, relativePath));
// const connectDatabase = backendRequire("src/config/database");
// const Category = backendRequire("src/modules/categories/category.model");
// const User = backendRequire("src/modules/users/user.model");
// const CustomerProduct = backendRequire("src/modules/customers/products/product.model");
// const cloudinary = backendRequire("src/config/cloudinary");
// const mongoose = require(require.resolve("mongoose", { paths: [BACKEND_DIR] }));

// const DATA_PATH = path.join(__dirname, "catalog-data.json");
// const IMAGE_DIR = path.join(__dirname, "product-images");
// const CLOUDINARY_FOLDER = "slicko/products/bulk-catalog";

// const imageExtensions = [".jpg", ".jpeg", ".png", ".webp"];

// function findImageForSku(sku) {
//   for (const ext of imageExtensions) {
//     const candidate = path.join(IMAGE_DIR, `${sku}${ext}`);
//     if (fs.existsSync(candidate)) return candidate;
//   }
//   return null;
// }

// async function uploadProductImage(filePath, sku, productName) {
//   const result = await cloudinary.uploader.upload(filePath, {
//     folder: CLOUDINARY_FOLDER,
//     public_id: sku.toLowerCase(),
//     overwrite: false,
//     resource_type: "image",
//     transformation: [
//       { width: 1600, height: 1600, crop: "limit" },
//       { quality: "auto" },
//       { fetch_format: "auto" }
//     ]
//   });

//   return {
//     url: result.secure_url,
//     publicId: result.public_id,
//     alt: productName,
//     isPrimary: true
//   };
// }

// async function main() {
//   const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
//   if (!Array.isArray(data.categories) || !Array.isArray(data.products)) {
//     throw new Error("catalog-data.json must contain categories and products arrays.");
//   }
//   if (data.products.length !== 100) {
//     throw new Error(`Expected exactly 100 products; found ${data.products.length}.`);
//   }

//   await connectDatabase();

//   const seller = await User.findOne({
//     role: { $in: ["seller", "admin"] },
//     isActive: true
//   }).sort({ createdAt: 1 });

//   if (!seller) {
//     throw new Error("No active seller/admin User found. Create/activate the seller account first.");
//   }

//   // Upsert categories by their unique slug; keep their MongoDB ObjectIds stable.
//   const categoryBySlug = new Map();
//   for (const [index, item] of data.categories.entries()) {
//     const category = await Category.findOneAndUpdate(
//       { slug: item.slug },
//       {
//         $set: {
//           name: item.name,
//           type: item.type,
//           description: item.description || "",
//           showOnHomepage: Boolean(item.showOnHomepage),
//           displayOrder: item.displayOrder ?? index + 1,
//           sortOrder: item.displayOrder ?? index + 1,
//           isActive: true
//         },
//         $setOnInsert: { imageUrl: "", parent: null }
//       },
//       { upsert: true, new: true, runValidators: true }
//     );
//     categoryBySlug.set(item.slug, category);
//   }

//   let inserted = 0;
//   let skippedExisting = 0;
//   let skippedMissingImage = 0;
//   const failures = [];

//   for (const item of data.products) {
//     try {
//       const existing = await CustomerProduct.findOne({ sku: item.sku }).select("_id");
//       if (existing) {
//         skippedExisting++;
//         continue;
//       }

//       const category = categoryBySlug.get(item.categorySlug);
//       if (!category || category.type !== "category") {
//         throw new Error(`Missing active product category: ${item.categorySlug}`);
//       }

//       const imagePath = findImageForSku(item.sku);
//       if (!imagePath) {
//         skippedMissingImage++;
//         console.warn(`SKIP ${item.sku}: no image file found in product-images/`);
//         continue;
//       }

//       const image = await uploadProductImage(imagePath, item.sku, item.name);

//       await CustomerProduct.create({
//         name: item.name,
//         slug: item.slug,
//         description: item.description,
//         brand: item.brand,
//         category: category._id,
//         seller: seller._id,
//         price: item.price,
//         compareAtPrice: item.compareAtPrice,
//         currency: "INR",
//         images: [image],
//         stock: item.stock,
//         sku: item.sku,
//         tags: item.tags,
//         isActive: item.isActive,
//         isFeatured: item.isFeatured
//       });

//       inserted++;
//       console.log(`INSERTED ${item.sku} - ${item.name}`);
//     } catch (error) {
//       failures.push({ sku: item.sku, error: error.message });
//       console.error(`FAILED ${item.sku}: ${error.message}`);
//     }
//   }

//   console.log("\n========== SLICKO BULK IMPORT SUMMARY ==========");
//   console.log(`Categories upserted: ${categoryBySlug.size}`);
//   console.log(`Products requested: ${data.products.length}`);
//   console.log(`Products inserted: ${inserted}`);
//   console.log(`Existing products skipped: ${skippedExisting}`);
//   console.log(`Missing product images skipped: ${skippedMissingImage}`);
//   console.log(`Failed products: ${failures.length}`);
//   if (failures.length) console.log("Failures:", JSON.stringify(failures, null, 2));

//   await mongoose.disconnect();

//   if (failures.length) process.exitCode = 1;
// }

// main().catch(async error => {
//   console.error("Bulk catalogue import stopped:", error);
//   await mongoose.disconnect().catch(() => {});
//   process.exitCode = 1;
// });





/**
 * SLICKO Bulk Catalogue Importer
 *
 * Run from backend directory:
 * node ../slicko_bulk_catalog_kit/seedCatalog.js
 *
 * Product images are optional.
 * If an image exists, it will be uploaded to Cloudinary.
 * If no image exists, the product will be inserted with images: [].
 *
 * Existing products with matching SKU are skipped.
 */

const fs = require("fs");
const path = require("path");

const BACKEND_DIR = path.resolve(__dirname, "../backend");

// Load dependencies and environment from backend
require(require.resolve("dotenv", {
  paths: [BACKEND_DIR]
})).config({
  path: path.join(BACKEND_DIR, ".env")
});

const backendRequire = (relativePath) =>
  require(path.join(BACKEND_DIR, relativePath));

const connectDatabase = backendRequire("src/config/database");
const Category = backendRequire("src/modules/categories/category.model");
const User = backendRequire("src/modules/users/user.model");
const CustomerProduct = backendRequire(
  "src/modules/customers/products/product.model"
);
const cloudinary = backendRequire("src/config/cloudinary");

const mongoose = require(
  require.resolve("mongoose", { paths: [BACKEND_DIR] })
);

const DATA_PATH = path.join(__dirname, "catalog-data.json");
const IMAGE_DIR = path.join(__dirname, "product-images");

const CLOUDINARY_FOLDER = "slicko/products/bulk-catalog";

const imageExtensions = [".jpg", ".jpeg", ".png", ".webp"];

// Find product image using SKU
function findImageForSku(sku) {
  for (const ext of imageExtensions) {
    const candidate = path.join(IMAGE_DIR, `${sku}${ext}`);

    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

// Upload image to existing Cloudinary account
async function uploadProductImage(filePath, sku, productName) {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: CLOUDINARY_FOLDER,
    public_id: sku.toLowerCase(),
    overwrite: false,
    resource_type: "image",
    transformation: [
      { width: 1600, height: 1600, crop: "limit" },
      { quality: "auto" },
      { fetch_format: "auto" }
    ]
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    alt: productName,
    isPrimary: true
  };
}

async function main() {
  const data = JSON.parse(
    fs.readFileSync(DATA_PATH, "utf8")
  );

  if (
    !Array.isArray(data.categories) ||
    !Array.isArray(data.products)
  ) {
    throw new Error(
      "catalog-data.json must contain categories and products arrays."
    );
  }

  if (data.products.length !== 100) {
    throw new Error(
      `Expected exactly 100 products; found ${data.products.length}.`
    );
  }

  await connectDatabase();

  // Find an existing active seller/admin account
  const seller = await User.findOne({
    role: { $in: ["seller", "admin"] },
    isActive: true
  }).sort({ createdAt: 1 });

  if (!seller) {
    throw new Error(
      "No active seller/admin User found. Create or activate the account first."
    );
  }

  // Insert/update categories using their unique slug
  const categoryBySlug = new Map();

  for (const [index, item] of data.categories.entries()) {
    const category = await Category.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          name: item.name,
          type: item.type,
          description: item.description || "",
          showOnHomepage: Boolean(item.showOnHomepage),
          displayOrder: item.displayOrder ?? index + 1,
          sortOrder: item.displayOrder ?? index + 1,
          isActive: true
        },
        $setOnInsert: {
          imageUrl: "",
          parent: null
        }
      },
      {
        upsert: true,
        new: true,
        runValidators: true
      }
    );

    categoryBySlug.set(item.slug, category);
  }

  let inserted = 0;
  let skippedExisting = 0;
  let insertedWithoutImages = 0;
  let insertedWithImages = 0;

  const failures = [];

  // Insert products
  for (const item of data.products) {
    try {
      // Avoid duplicate products
      const existing = await CustomerProduct.findOne({
        sku: item.sku
      }).select("_id");

      if (existing) {
        skippedExisting++;
        console.log(`SKIPPED EXISTING: ${item.sku}`);
        continue;
      }

      // Find the product category
      const category = categoryBySlug.get(item.categorySlug);

      if (!category || category.type !== "category") {
        throw new Error(
          `Missing product category: ${item.categorySlug}`
        );
      }

      // Images are OPTIONAL
      let images = [];

      const imagePath = findImageForSku(item.sku);

      if (imagePath) {
        const image = await uploadProductImage(
          imagePath,
          item.sku,
          item.name
        );

        images = [image];
        insertedWithImages++;
      } else {
        insertedWithoutImages++;
        console.log(
          `NO IMAGE: ${item.sku} - inserting without image`
        );
      }

      // Create product using existing CustomerProduct schema
      await CustomerProduct.create({
        name: item.name,
        slug: item.slug,
        description: item.description,
        brand: item.brand,

        category: category._id,
        seller: seller._id,

        price: item.price,
        compareAtPrice: item.compareAtPrice,
        currency: "INR",

        images: images,

        stock: item.stock,
        sku: item.sku,
        tags: item.tags,

        isActive: item.isActive,
        isFeatured: item.isFeatured
      });

      inserted++;

      console.log(
        `INSERTED: ${item.sku} - ${item.name}`
      );

    } catch (error) {
      failures.push({
        sku: item.sku,
        error: error.message
      });

      console.error(
        `FAILED: ${item.sku} - ${error.message}`
      );
    }
  }

  // Final import summary
  console.log("\n========== SLICKO BULK IMPORT SUMMARY ==========");

  console.log(`Categories upserted: ${categoryBySlug.size}`);
  console.log(`Products requested: ${data.products.length}`);
  console.log(`Products inserted: ${inserted}`);
  console.log(`Products with images: ${insertedWithImages}`);
  console.log(`Products without images: ${insertedWithoutImages}`);
  console.log(`Existing products skipped: ${skippedExisting}`);
  console.log(`Failed products: ${failures.length}`);

  if (failures.length > 0) {
    console.log(
      "Failures:",
      JSON.stringify(failures, null, 2)
    );
  }

  await mongoose.disconnect();

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

main().catch(async (error) => {
  console.error("Bulk catalogue import stopped:", error);

  await mongoose.disconnect().catch(() => {});

  process.exitCode = 1;
});
