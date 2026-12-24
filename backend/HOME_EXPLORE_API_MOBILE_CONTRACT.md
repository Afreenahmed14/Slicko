# SLICKO Home API integration

Mobile home services now use the existing live backend endpoints when `EXPO_PUBLIC_API_BASE_URL` is configured.

- Hero: `GET /homepage/campaigns?placement=hero`
- Categories: `GET /categories?type=category&parent=root`
- Trending: `GET /products/trending?limit=12` (new; active, in-stock catalogue products)
- Best sellers: `GET /homepage/best-sellers?limit=12`
- Recommendations: `GET /products/recommended` (authenticated customer route; errors are surfaced if signed out)
- Exclusive collection: `GET /homepage/collections`
- Featured offer: `GET /homepage/offers`
- Brands: `GET /homepage/brands`
- Newsletter subscribe: `POST /newsletter/subscribe` with `{ email }`

The mobile service maps backend MongoDB documents and response envelopes into the existing UI types. It does not invent customer-facing catalogue records.

Not supported by the current backend: newsletter unsubscribe, occasion-specific curated content, inspiration gallery, fresh-drop reminders, reviews gallery, reward balances. These are not represented as successful live API calls.
