# Fashion photography

Drop your licensed photos here (e.g. `hero-new-arrivals.jpg`, `cat-women.jpg`, `prod-floral-dress.jpg`)
and register each one in `src/data/images.ts`:

    'cat-women': require('../assets/fashion/cat-women.jpg'),

Until an image is registered (or the backend supplies `imageUrl`), the UI shows a brand-tinted fallback tile.
Recommended: hero 1200×700, category 400×400, product 600×600, occasion 400×300, banners 1200×600 (JPEG/WebP, <200 KB).
