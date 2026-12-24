# SLICKO Customer Product API Contract

All paths are relative to `/api/v1`.

- `GET /products?page=1&limit=12&category=<categoryId>&brand=<brand>&minPrice=<n>&maxPrice=<n>&sort=newest`
  Returns `{ success, results, data: { products, pagination } }`.
- `GET /products/search?q=<term>&category=<categoryId-or-slug>&collection=<tag>&sort=relevance&page=1&pageSize=20`
  Returns `{ success, data: { items, page, pageSize, hasMore, total } }`.
- `GET /products/:productId`
  Returns `{ success, data: { product } }`.
- `GET /products/:productId/similar`
  Returns `{ success, data: [products] }`, using active in-stock products from the same category.
- `GET /products/:productId/complete-the-look`
  Returns `{ success, data: [products] }`, using only existing active in-stock catalogue products. This is a basic catalogue-derived recommendation, not a curated outfit engine.
- `GET /products/brands`
  Returns `{ success, data: { brands } }`.

Product reviews and pincode delivery estimates are not exposed by this backend yet. They must not be represented as successful persisted reviews or live delivery promises until a review model/workflow and serviceability rules/provider are implemented.

## Mobile response mapping

The mobile product-details service unwraps `data.product` and maps the backend document to the UI's `ProductDetails` type. Search uses the shared commerce request helper to unwrap `data` before exposing the `Paginated<ProductSummary>` shape. Similar/complete-the-look results are catalogue documents and should be mapped at the service boundary if their UI consumer requires the narrower `Product` type.
