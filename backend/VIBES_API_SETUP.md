# SLICKO Vibes API

All endpoints are relative to `/api/v1`.

## Customer APIs
- `GET /explore/reels?page=1&limit=12&category=Streetwear`
  - Returns published reels and their active, in-stock catalogue products.
  - Each reel includes creator profile, engagement counts, outfit metadata and product IDs.
- `GET /explore/reels/:reelId/recommended`
  - Returns related published reels from the same category or creator.
- `POST /explore/reels/:reelId/like` (customer auth)
- `DELETE /explore/reels/:reelId/like` (customer auth)
- `POST /creators/:creatorId/follow` (customer auth)
- `DELETE /creators/:creatorId/follow` (customer auth)

## Database publishing
The feed intentionally returns only `isPublished: true` reels with `publishedAt` in the past. A reel must reference a real User creator and real CustomerProduct records. Store the hosted MP4/HLS URL in `videoUrl`; do not store local device paths or Pixabay API URLs.

A reel can be inserted by the trusted admin/content workflow with:
- `title`, `videoUrl`, `creator`
- `products`: array of existing CustomerProduct ObjectIds
- optional `caption`, `imageUrl`, `category`, `outfitName`, `outfitDescription`, `audioTitle`, `audioArtist`
- `isPublished: true`, `publishedAt: new Date()`

No upload/storage provider was present in the supplied backend, so this stage does not fabricate a video-upload endpoint. Host the video in the approved media storage first, then publish its HTTPS URL in the database. Creator follow and reel like records are persisted with unique indexes to prevent duplicate relationships.
