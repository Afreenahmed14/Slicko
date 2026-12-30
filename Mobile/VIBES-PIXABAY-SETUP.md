# SLICKO Vibes — Pixabay backend integration

Pixabay is accessed only by the SLICKO backend. The mobile application never receives or stores the Pixabay API key.

## Backend environment

Add the key to `backend/.env` (not `Mobile/.env`):

```env
PIXABAY_API_KEY=PASTE_YOUR_PIXABAY_API_KEY_HERE
```

Keep the key private and do not commit `backend/.env`. The key must be the complete API key shown in the `key (required)` parameter on https://pixabay.com/api/docs/ after signing in. A Pixabay user/profile ID is not an API key.

## Mobile environment

Keep only the SLICKO backend configuration in `Mobile/.env`:

```env
EXPO_PUBLIC_API_BASE_URL=http://YOUR_COMPUTER_LAN_IP:5000
EXPO_PUBLIC_ENDPOINT_EXPLORE_REELS=/explore/reels
```

Do not add `EXPO_PUBLIC_PIXABAY_API_KEY`.

## Admin API

All routes below require an authenticated admin access token:

- `GET /api/v1/admin/pixabay/videos/search?q=fashion` — search Pixabay videos.
- `POST /api/v1/admin/pixabay/reels/import` — import a selected video into Cloudinary and create a SLICKO reel draft. Body: `{ "videoUrl": "...", "thumbnailUrl": "...", "title": "...", "caption": "...", "category": "Trending", "productIds": [], "publish": false }`.
- `GET /api/v1/admin/pixabay/reels` — list admin reels.
- `PATCH /api/v1/admin/pixabay/reels/:reelId/publish` — publish a reel.
- `DELETE /api/v1/admin/pixabay/reels/:reelId` — delete a reel.

Imported videos are drafts by default. Add real SLICKO product IDs when importing; Pixabay cannot identify garments in stock footage. Publishing makes the reel available through the existing `GET /api/v1/explore/reels` feed.

## Requirements and testing

- Configure `PIXABAY_API_KEY` in backend `.env`.
- Configure Cloudinary credentials in backend `.env` to import videos.
- Restart the backend after environment changes.
- The backend listens on `0.0.0.0` so devices on the same trusted LAN can reach it.
- Search responses are cached in backend memory for 24 hours.
- The mobile Vibes UI and existing reel/product response contract are unchanged.
