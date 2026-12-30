# SLICKO seller media + cart pricing patch

## Seller media API (seller-authenticated)
- GET /api/v1/seller/media/images/search?q=women%20kurta
- GET /api/v1/seller/media/videos/search?q=streetwear
- POST /api/v1/seller/media/products/import-image JSON: { productId, imageUrl, alt }
- GET /api/v1/seller/media/reels
- POST /api/v1/seller/media/reels JSON: { title, caption, category, videoUrl, thumbnailUrl, productIds, publish }
- PATCH /api/v1/seller/media/reels/:reelId JSON: { isPublished: true } (also title/caption/category/products)
- DELETE /api/v1/seller/media/reels/:reelId

Media is uploaded to Cloudinary before its URL is saved. Sellers can only attach their own active products to reels and can only manage reels they created. APIs require the existing seller JWT role. Configure PIXABAY_API_KEY in backend/.env; existing Cloudinary configuration is reused.

## Cart pricing
The backend cart controller is the source of truth and excludes savedItems from pricing. The website cart service now retains backend pricing, and ShopContext/Cart use backend payable and delivery values instead of re-deriving totals with the frontend delivery threshold. Saved-for-later remains separate and does not contribute to bag count or total.

## Remaining UI work
This patch adds backend seller media APIs and corrects website cart pricing state. It does not add the visual seller-dashboard search/preview UI or update the mobile cart screen. Run tests and verify against a development database before deployment.
