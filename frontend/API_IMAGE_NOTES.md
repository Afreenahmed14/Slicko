# SLICKO catalogue image updates

- Kids collection now contains 10 remote Unsplash image endpoints and no downloaded/local kids image directory.
- Kids product records are tagged for ages 5–10 and expose sizes 5Y through 10Y.
- The DummyJSON catalogue request now asks for the full available catalogue (`limit=0`); the existing FakeStore API fallback remains enabled for supported fashion categories.
- The landing hero campaign carousel advances every 5 seconds and is no longer paused by mouse hover.

Images are loaded from their remote source at runtime, so an internet connection is required for those product photos. The project still supports the existing backend catalogue first, then the public demo catalogue and curated fallback data.
