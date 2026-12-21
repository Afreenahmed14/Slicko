# SLICKO Vibes — Free Pixabay Video API (Mobile Development)

## What is integrated

- Vibes requests fashion stock videos from Pixabay's official video API when no SLICKO backend URL is configured.
- It maps Pixabay MP4 URLs and thumbnails into the existing `expo-video` reel player.
- It uses a 24-hour AsyncStorage cache, as required by Pixabay's API documentation.
- It displays Pixabay creator/source attribution in each reel caption.
- It enriches each Pixabay reel with temporary style-inspired product picks fetched from the existing DummyJSON fashion catalogue adapter.
- Temporary products are clearly marked as previews and cannot be purchased through the SLICKO cart.
- If the SLICKO backend is configured later, the backend feed takes priority over Pixabay.

## Step 1 — Get the free API key

1. Create/sign in to a Pixabay account.
2. Open https://pixabay.com/api/docs/
3. Get your API key from the API documentation page.
4. Add it to the mobile app `.env`:

```env
EXPO_PUBLIC_PIXABAY_API_KEY=PASTE_YOUR_PIXABAY_KEY_HERE
```

Do not send the key in chat or commit `.env` to Git.

## Step 2 — Remove the incorrect backend URL

The URL pasted previously is malformed:

`https://your-slicko-api-domain/nEXPO_PUBLIC_ENDPOINT_EXPLORE_REELS=/explore/reels/n`

There is no backend yet, so remove/comment out these variables for now:

```env
EXPO_PUBLIC_API_BASE_URL=
EXPO_PUBLIC_ENDPOINT_EXPLORE_REELS=
```

Do not append endpoint environment-variable text to the base URL. When the backend exists,
the base URL will be only the deployed origin, for example `https://api.your-real-domain.com`,
and the endpoint override will be `/explore/reels`.

## Step 3 — Restart Expo

After saving `.env`, stop the running Metro server and run:

```bash
npx expo start -c
```

Open Vibes while connected to the internet.

## Important security note

`EXPO_PUBLIC_PIXABAY_API_KEY` is bundled into the mobile app and can be extracted.
It is acceptable only for a temporary local development/test build. Before public release,
move the Pixabay request to the SLICKO backend, store the key as a server secret, and have
the backend cache/proxy approved video results. Pixabay's API documentation currently
states a default limit of 100 requests per 60 seconds and requires API responses to be
cached for 24 hours. It also asks apps to show Pixabay as the source. See:
https://pixabay.com/api/docs/

## Temporary product-combo behaviour

Pixabay supplies stock videos, not product catalogue records, and cannot identify the exact garments worn in a clip. During frontend development, Vibes uses the existing DummyJSON fashion API adapter to display style-inspired product combinations. These are preview-only external demo catalogue records, not SLICKO seller inventory, and they are not verified as the exact garments in the video. The Combo page allows browsing and selection, but cart purchasing stays disabled for these external IDs.

When the SLICKO backend is ready, its `/explore/reels` response takes priority and should include real SLICKO product IDs in each reel's `products` array. See `VIBES-EXTERNAL-CATALOGUE-PREVIEW.md` and `VIBES-API-CONTRACT.md`.

## Backend response when it is ready

The configured `/explore/reels` endpoint should return approved videos and real product
records in the existing `Reel` contract. Backend videos should take priority over Pixabay.
