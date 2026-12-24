# SLICKO Seller Product API — Phase 3

All routes require `Authorization: Bearer <sellerAccessToken>` and the `seller` role.

Base path: `/api/v1/seller/products`

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | List only the authenticated seller's products. Supports `page`, `limit`, `status=active|inactive`, `category`, `search`, and `sort=newest|oldest|price_asc|price_desc|stock_asc`. |
| GET | `/:productId` | Read one of the authenticated seller's products, including inactive products. |
| POST | `/` | Create a product. Accepts JSON or multipart form data; optional `images` files (up to 8). |
| PATCH | `/:productId` | Update an owned product. |
| DELETE | `/:productId` | Soft-delete/deactivate an owned product. |
| POST | `/:productId/images` | Add up to 8 product images (5 MB each; JPG, PNG, WEBP, AVIF). |
| DELETE | `/:productId/images` | Remove an owned product image using its `publicId`. |

## Create product body

```json
{
  "name": "Classic Cotton Shirt",
  "description": "Regular fit cotton shirt",
  "brand": "Slicko Basics",
  "category": "REPLACE_WITH_ACTIVE_CATEGORY_ID",
  "price": 799,
  "compareAtPrice": 999,
  "stock": 25,
  "sku": "SHIRT-001",
  "tags": ["shirt", "cotton", "menswear"]
}
```

When uploading images, choose `multipart/form-data`, add the fields above, and attach each image under the field name `images`.

## Security and behavior

- Every seller route is protected by JWT authentication and seller-role authorization.
- List and detail queries are scoped by `seller: req.user._id`.
- Existing product write handlers enforce ownership before update, deactivate, or image changes.
- Sellers cannot set `isFeatured` through these seller-specific validation schemas.
- Products reuse the existing `Product` collection and existing customer product catalog; no duplicate product model was introduced.
- Image upload requires valid Cloudinary environment configuration.
- Category must already exist and be active when creating/updating a product.
- Product variants (size/color) are not implemented in the current Product schema; do not send variant fields yet.
