# SLICKO Homepage Content API

Base URL: `/api/v1`. Public homepage routes are read-only. All `/homepage/admin/*` routes require an active admin JWT (`Authorization: Bearer <accessToken>`).

## Public routes

- `GET /homepage/campaigns` — published, active campaigns inside their schedule; optional `?placement=hero|promo|seasonal`.
- `GET /homepage/offers` — published, active homepage offers, with eligible products populated.
- `GET /homepage/brands` — published brands ordered by `displayOrder`.
- `GET /homepage/collections` — active collection categories where `showOnHomepage=true`, ordered by `displayOrder`.
- `GET /homepage/best-sellers?limit=10` — ranks products by units on non-cancelled/non-pending orders; falls back to active featured in-stock products when no sales data exists.
- `POST /newsletter/subscribe` — JSON `{ "email": "customer@example.com" }`; returns 409 for an existing subscription.

## Admin image upload

`POST /homepage/admin/assets` as `multipart/form-data`, field name `image`. Accepts JPG, PNG, WEBP and AVIF up to 5 MB. Returns `{ data: { url, publicId } }`. Save the returned `url` in campaign `desktopImage`/`mobileImage`, brand `logo`, or collection `imageUrl`.

## Admin campaigns

- `POST /homepage/admin/campaigns`
- `PATCH /homepage/admin/campaigns/:id`
- `DELETE /homepage/admin/campaigns/:id`

Example create body:

```json
{
  "title": "Summer Fashion Edit",
  "description": "Breezy styles for the season",
  "eyebrow": "NEW SEASON COLLECTION",
  "badgeText": "UP TO 60% OFF",
  "discountPercentage": 60,
  "desktopImage": "https://res.cloudinary.com/.../summer.webp",
  "mobileImage": "https://res.cloudinary.com/.../summer-mobile.webp",
  "ctaText": "Shop Now",
  "ctaLink": "/new-arrivals",
  "placement": "hero",
  "priority": 100,
  "startsAt": "2026-12-01T00:00:00.000Z",
  "endsAt": "2027-01-01T00:00:00.000Z",
  "isActive": true,
  "isPublished": true
}
```

Valid placements: `hero`, `promo`, `seasonal`.

## Admin offers

- `POST /homepage/admin/offers`
- `PATCH /homepage/admin/offers/:id`
- `DELETE /homepage/admin/offers/:id`

Example body:

```json
{
  "name": "Mega Fashion Deals",
  "description": "Limited-time offers on top styles",
  "discountPercentage": 40,
  "bannerImage": "https://res.cloudinary.com/.../deals.webp",
  "ctaLink": "/deals",
  "products": ["PRODUCT_OBJECT_ID"],
  "startsAt": "2026-12-01T00:00:00.000Z",
  "endsAt": "2027-01-01T00:00:00.000Z",
  "showOnHomepage": true,
  "isActive": true,
  "isPublished": true
}
```

## Admin brands

- `POST /homepage/admin/brands`
- `PATCH /homepage/admin/brands/:id`
- `DELETE /homepage/admin/brands/:id`

Create body: `{ "name": "Example Brand", "logo": "https://res.cloudinary.com/.../logo.webp", "displayOrder": 1, "isPublished": true }`. Slug is generated from name if omitted.

## Admin collections

- `POST /homepage/admin/collections`
- `PATCH /homepage/admin/collections/:id`
- `DELETE /homepage/admin/collections/:id` (soft-unpublishes)

Create body: `{ "name": "Fashion", "description": "Fashion collection", "imageUrl": "https://res.cloudinary.com/.../fashion.webp", "showOnHomepage": true, "displayOrder": 1, "isActive": true }`. Collection records use the existing `Category` model with `type="collection"`.

## Publishing behaviour

Public homepage endpoints only return published/active content in its schedule. To publish or remove content, use the admin PATCH route to update `isPublished`, `isActive`, `showOnHomepage`, schedule or priority/order. Frontend homepage content refreshes on mount, focus, tab visibility and every 60 seconds.
