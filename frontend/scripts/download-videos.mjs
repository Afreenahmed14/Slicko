// Run from the project folder:  node scripts/download-videos.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const code = await readFile(new URL('src/pages/reels/Reels.jsx', root), 'utf8');
const ids = [...code.matchAll(/sourcePage: '[^']*-(\d+)\/'/g)].map(m => m[1]);
await mkdir(new URL('public/videos/', root), { recursive: true });

let saved = 0;
for (const id of ids) {
  let ok = false;
  for (const quality of ['720', '360']) {
    try {
      const res = await fetch(`https://assets.mixkit.co/videos/${id}/${id}-${quality}.mp4`);
      if (!res.ok || !res.headers.get('content-type')?.startsWith('video')) continue;
      await writeFile(new URL(`public/videos/${id}.mp4`, root), Buffer.from(await res.arrayBuffer()));
      ok = true;
      break;
    } catch { /* try the next quality */ }
  }
  if (ok) saved++;
  console.log(`${id}: ${ok ? 'saved' : 'FAILED'}`);
}
console.log(`${saved} of ${ids.length} videos saved to public/videos`);
