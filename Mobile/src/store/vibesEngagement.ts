import { createStore } from './createStore';
import { isApiConfigured } from '../services/apiClient';
import { setCreatorFollow, setReelLike } from '../services/vibes';
import type { Reel } from '../types/explore';

/** Per-session like / follow overrides. With a backend they are optimistic and rolled back on failure. */
type S = { liked: Record<string, boolean>; following: Record<string, boolean> };
export const vibesEngagement = createStore<S>({ liked: {}, following: {} });

export const isLiked = (s: S, reel: Reel) => s.liked[reel.id] ?? reel.engagement?.liked ?? false;
export const isFollowing = (s: S, reel: Reel) => (reel.creator ? s.following[reel.creator.id] ?? reel.creator.following ?? false : false);
export const likeCount = (s: S, reel: Reel) => {
  const base = reel.engagement?.likes;
  if (base == null) return null;
  const was = reel.engagement?.liked ?? false;
  const now = isLiked(s, reel);
  return Math.max(0, base + (now === was ? 0 : now ? 1 : -1));
};

export async function toggleLike(reel: Reel) {
  const next = !isLiked(vibesEngagement.get(), reel);
  vibesEngagement.set((s) => ({ liked: { ...s.liked, [reel.id]: next } }));
  if (!isApiConfigured()) return; // no backend: stays a local preference (as before)
  try { await setReelLike(reel.id, next); } catch { vibesEngagement.set((s) => ({ liked: { ...s.liked, [reel.id]: !next } })); }
}

export async function toggleFollow(reel: Reel) {
  if (!reel.creator) return;
  const id = reel.creator.id;
  const next = !isFollowing(vibesEngagement.get(), reel);
  vibesEngagement.set((s) => ({ following: { ...s.following, [id]: next } }));
  if (!isApiConfigured()) return;
  try { await setCreatorFollow(id, next); } catch { vibesEngagement.set((s) => ({ following: { ...s.following, [id]: !next } })); }
}
