// Static editorial photography (Unsplash high-resolution fashion & lifestyle photography).
// Marketing visuals only — products always come from the API.
const u = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=84`;

export const IMG = {
  headphones: u('1505740420928-5e560c06d30e', 900),
  handbag: u('1584917865442-de89df76afd3', 900),
  sneakers: u('1542291026-7eec264c27ff', 1000),
  perfume: u('1541643600914-78b084683601', 900),
  watch: u('1524592094714-0f0654e20314', 900),
  fashion: u('1483985988355-763728e1935b', 1600),
  fashion2: u('1490481651871-ab68de25d43d', 1600),
  fashion3: u('1515886657613-9f3515b0c78f', 1400),
  accessories: u('1611652022419-a9419f74343d', 900),
  beauty: u('1596462502278-27bfdc403348', 900),
  living: u('1600607687939-ce8a6c25118c', 900),
  electronics: u('1511707171634-5f897ff02aa9', 900),
  about: u('1539109136881-3be0616acf4b', 1600),
};

export const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#1B1B1B"/><text x="50%" y="50%" fill="#D8C2A8" font-family="Georgia,serif" font-size="32" letter-spacing="6" text-anchor="middle">SLICKO</text></svg>'
  );
