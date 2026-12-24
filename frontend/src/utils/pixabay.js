// Pixabay videos and photos, cached for 24 hours as Pixabay's API rules ask.
const KEY = import.meta.env.VITE_PIXABAY_KEY;
const DAY = 24 * 60 * 60 * 1000;
const pending = new Map();

function search(type, q) {
  const id = `slicko_px2_${type}_${q}`;
  try {
    const saved = JSON.parse(localStorage.getItem(id));
    if (saved && Date.now() - saved.time < DAY) return Promise.resolve(saved.hits);
  } catch { /* no usable cache */ }
  if (!KEY) return Promise.reject(new Error('VITE_PIXABAY_KEY is missing'));
  if (!pending.has(id)) {
    const path = type === 'videos' ? 'videos/' : '';
    const extra = type === 'videos' ? '' : '&image_type=photo';
    const request = fetch(`https://pixabay.com/api/${path}?key=${KEY}&q=${encodeURIComponent(q)}&per_page=${type === 'videos' ? 50 : 200}&safesearch=true${extra}`)
      .then(res => {
        if (!res.ok) throw new Error(`Pixabay error ${res.status}`);
        return res.json();
      })
      .then(data => {
        // Keep only what the site shows, so the browser cache stays small.
        const hits = data.hits.map(h => ({ id: h.id, tags: h.tags, user: h.user, pageURL: h.pageURL, videos: h.videos && { small: h.videos.small, medium: h.videos.medium }, webformatURL: h.webformatURL }));
        try { localStorage.setItem(id, JSON.stringify({ time: Date.now(), hits })); } catch { /* storage full or blocked */ }
        return hits;
      })
      .finally(() => pending.delete(id));
    pending.set(id, request);
  }
  return pending.get(id);
}

const HAIR = /hair|salon|barber/i;
const MAN = /\b(man|men|male|boy|guy)\b/i;
const WOMAN = /\b(woman|women|female|girl|lady)\b/i;

// Drop hair-styling results, and keep men's and women's searches to their own.
function suits(tags, q) {
  if (HAIR.test(tags)) return false;
  if (q.startsWith('man ')) return MAN.test(tags) && !WOMAN.test(tags);
  if (q.startsWith('woman ')) return WOMAN.test(tags) && !MAN.test(tags);
  return true;
}

export const searchVideos = q => search('videos', q).then(hits => hits.filter(h => suits(h.tags, q)));
export const searchPhotos = q => search('photos', q).then(hits => hits.filter(h => suits(h.tags, q)));

// Search words for each shop department and reel topic.
export const TOPICS = {
  "Women's Clothing": 'woman dress fashion',
  "Men's Clothing": 'man fashion style',
  'Bags & Luggage': 'handbag',
  'Footwear & Shoes': 'shoes',
  Watches: 'fashion accessories',
};
