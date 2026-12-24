# SLICKO Seller Store Management API

Base path: `/api/v1/seller/auth`

All store endpoints require `Authorization: Bearer <sellerAccessToken>` and a user with the `seller` role. Sellers can only read or update the SellerProfile linked to their own authenticated user ID.

## GET `/store`
Returns the authenticated seller's active store profile.

## PATCH `/store`
Updates only supplied store fields. Supported fields:
- `storeName` (2–120 characters)
- `businessType` (`individual`, `sole_proprietorship`, `partnership`, `llp`, `private_limited`, `other`)
- `contactName`
- `phone`
- `address` (partial update: `line1`, `line2`, `city`, `state`, `postalCode`, `country`)
- `gstin`
- `pan`

At least one supported field is required. Unknown fields are rejected. Account status, owner user ID and verification state cannot be changed through this endpoint.

Example:

```json
{
  "storeName": "Updated Store Name",
  "address": {
    "city": "Bengaluru",
    "postalCode": "560001"
  }
}
```

Responses use the standard `{ "success": true, "data": { "store": ... } }` envelope.
