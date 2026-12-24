# SLICKO Stage 8 – Customer Reviews (verified purchases)

## Implemented
- Added a MongoDB `ProductReview` model with unique product/user/order constraint.
- Public review listing returns approved reviews only, rating average and distribution.
- Customers can submit a review only when they own a delivered order containing that exact product.
- New submissions are `pending` moderation; they do not appear publicly until approved.
- Authenticated customers can add/remove helpful votes on approved reviews.
- Mounted routes under `/api/v1`:
  - `GET /products/:productId/reviews?sort=recent|helpful|highest|lowest&filter=all|1..5`
  - `POST /products/:productId/reviews` body: `{ orderId, rating, title?, text }`
  - `POST /reviews/:reviewId/helpful`
  - `DELETE /reviews/:reviewId/helpful`

## Not implemented in this stage
- No admin moderation screen/workflow yet. Reviews remain pending until an authorized moderation workflow is added.
- The existing mobile review component is read-only; the submit-review form and order-based review entry point remain a UI task.
- Photo/video uploads, fit attributes and review image filtering are not supported by the backend.
- Coupon engine, wallet and PayLater remain unavailable because this source package has no real coupon, wallet or lending-partner models/services. No fake balance, coupon discount or credit activation was introduced.
- Pincode delivery estimate/serviceability remains unavailable: the existing delivery module handles admin courier-partner assignment, not a customer pincode serviceability provider. Do not present a guessed ETA.
- Razorpay/payment gateway remains deferred as agreed.

## Validation
- Run `node --check` on changed/new backend JavaScript files.
- Install dependencies and run backend Jest tests, mobile `npm run typecheck`, then integration-test with a test MongoDB database before deployment.
