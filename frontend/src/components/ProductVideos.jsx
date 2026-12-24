import React, { useEffect, useState } from 'react';
import { searchVideos, TOPICS } from '../utils/pixabay';

// Three stock videos per product. The product id decides which three.
export default function ProductVideos({ product }) {
  const [state, setState] = useState({ id: null, videos: [] });
  const word = TOPICS[product.parentCategory] || 'fashion';

  useEffect(() => {
    let active = true;
    searchVideos(word)
      .then(hits => {
        const start = [...String(product.id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 0);
        const videos = Array.from({ length: Math.min(3, hits.length) }, (_, i) => hits[(start + i) % hits.length]);
        if (active) setState({ id: product.id, videos });
      })
      .catch(() => active && setState({ id: product.id, videos: [] }));
    return () => { active = false; };
  }, [product.id, word]);

  if (state.id !== product.id) return <p>Loading videos…</p>;
  if (!state.videos.length) return <p>Videos are not available right now.</p>;

  return (
    <div style={{ width: '100%' }}>
      <h3>Style inspiration</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        {state.videos.map(v => (
          <video key={v.id} src={v.videos.small.url} poster={v.videos.small.thumbnail} controls muted playsInline preload="none" style={{ width: '100%', borderRadius: 12 }} />
        ))}
      </div>
      <small>Stock videos from <a href="https://pixabay.com/" target="_blank" rel="noreferrer">Pixabay</a>, not footage of this item.</small>
    </div>
  );
}
