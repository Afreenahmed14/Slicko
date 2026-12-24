# SLICKO Bulk Catalogue Kit

This kit is built against the supplied backend(9).zip schema:
- Category: `src/modules/categories/category.model.js`
- Customer product: `src/modules/customers/products/product.model.js`
- Seller identity: active `User` with role `seller` or `admin`
- Cloudinary: existing `src/config/cloudinary.js`

It does not edit backend source files.

## Contents
- `catalog-data.json`: 25 categories/collections and 100 mixed catalogue product records.
- `seedCatalog.js`: idempotent importer. Existing SKUs are skipped.
- `product-images/`: place one image per product here.

## Image naming
Use exactly the SKU as the filename:
- `SLK-MENS-001.jpg`
- `SLK-WOMENS-011.webp`
- `SLK-FOOT-031.png`

Supported: `.jpg`, `.jpeg`, `.png`, `.webp`.

The importer uploads each image to the existing Cloudinary account and stores `url` and `publicId` in the product `images` array. Each imported product gets one primary image. Add more images later through the existing product image API (maximum 8 per product).

## Prerequisites
1. Backend `.env` has valid `MONGODB_URI`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
2. Backend dependencies are installed.
3. At least one active `User` exists with role `seller` or `admin`.
4. Put all 100 image files in `product-images/`.

## Dry checks before importing
- Back up the MongoDB database.
- Confirm the backend `.env` points to the intended database.
- Confirm the active seller/admin account is the intended catalogue owner.
- Confirm the images are licensed/owned and represent the actual product.

## Run
From the backend directory:
```bash
node ../slicko_bulk_catalog_kit/seedCatalog.js
```

The script upserts categories by slug, skips existing product SKUs, and inserts only products whose matching image file exists. It does not overwrite existing products.

## Important media limitation
The existing customer product model stores image objects only (`url`, `publicId`, `alt`, `isPrimary`). It has no video field. This kit does not store videos or invent a new schema. Product videos require a separate approved backend feature/schema/API change.

## Important catalogue note
Collections such as Winter, Monsoon, Men's, Women's, Casual, Festival, Office and Party are represented as `Category` documents with type `collection`. Products are assigned to their primary product category and tagged with collection slugs, matching the customer search controller's `collection` tag filtering behavior.
