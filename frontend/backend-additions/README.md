# Backend additions (reference implementation — NOT verified against your codebase)

I could not read your backend, so this is a drop-in *starting point* for the homepage content APIs the frontend expects.
Before using it, adapt these three things to your project:
1. `protect` / `authorize('admin')` below are **placeholders** — replace with your real admin auth middleware (never expose the admin routes publicly).
2. `Product` / `Order` import paths and field names (`items.product`, `items.quantity`, `isPublished`…) — match your schemas.
3. Image uploads: admin routes accept an already-uploaded Cloudinary URL (`image` string). Wire your existing Cloudinary upload middleware in front of them if you want file upload here.

Mount in `app.js`:
```js
const content = require('./routes/homepageContent.routes');
app.use('/api/v1', content);
```
Public (no auth): `GET /collections /campaigns /offers /brands /products/best-sellers`, `POST /newsletter/subscribe`
Personalised (auth): `GET /products/recommendations`
Admin (auth + admin role): `POST|PUT|DELETE /admin/{collections,campaigns,offers,brands}`

Public endpoints already return only published/active/in-schedule records; the frontend filters again defensively.
Also add `app.use(cors({ origin: <your frontend origin> }))` if you have not.
