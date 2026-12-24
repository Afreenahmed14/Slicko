/**
 * AI Virtual Try-On for a complete outfit. The backend owns the AI provider.
 * Expected contract is documented in VIBES-API-CONTRACT.md.
 *
 * Privacy rules enforced here:
 *  - explicit `consent` flag is required and sent with the upload;
 *  - only HTTPS (or localhost in dev) is accepted for the upload;
 *  - the source photo is deleted server-side as soon as a result is shown (`deleteTryOnPhoto`);
 *  - the photo is never cached or persisted by the app.
 * Nothing is ever faked: when the endpoint is not configured the feature reports itself unavailable.
 */
import type * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import { ENDPOINTS, buildPath } from '../config/endpoints';
import type { TryOnItem, TryOnJob } from '../types/vibes';
import { ApiError, isApiConfigured } from './apiClient';
import { getAuthToken } from './authToken';
import { commerceRequest } from './commerce/http';

const BASE = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');

export const outfitTryOnConfigured = () => isApiConfigured() && !!ENDPOINTS.tryOn.outfit;

const secureTransport = () => !!BASE && (BASE.startsWith('https://') || (__DEV__ && /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)/.test(BASE)));

export type TryOnRequest = {
  photo: ImagePicker.ImagePickerAsset;
  reelId: string;
  items: TryOnItem[];
  /** Outfit pieces the customer deselected — sent so the service can leave them out. */
  excludedProductIds: string[];
  consent: true;
  signal?: AbortSignal;
};

/** POST multipart → job. */
export async function createOutfitTryOn(req: TryOnRequest): Promise<TryOnJob> {
  if (!outfitTryOnConfigured() || !ENDPOINTS.tryOn.outfit || !BASE) throw new ApiError('NOT_CONFIGURED', 'Outfit try-on is not connected yet');
  if (!secureTransport()) throw new ApiError('NETWORK', 'Photos can only be uploaded over a secure (HTTPS) connection.');
  if (!req.items.length) throw new ApiError('HTTP', 'Select at least one outfit item to try on.');
  const form = new FormData();
  form.append('consent', 'true');
  form.append('reelId', req.reelId);
  form.append('items', JSON.stringify(req.items));
  form.append('excludedProductIds', JSON.stringify(req.excludedProductIds));
  const file = Platform.OS === 'web'
    ? await (await fetch(req.photo.uri)).blob()
    : ({ uri: req.photo.uri, name: req.photo.fileName ?? 'photo.jpg', type: req.photo.mimeType ?? 'image/jpeg' } as never);
  form.append('photo', file as never);
  const token = await getAuthToken();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort('timeout'), 60000);
  req.signal?.addEventListener('abort', () => ctrl.abort(req.signal?.reason));
  try {
    const res = await fetch(`${BASE}${ENDPOINTS.tryOn.outfit}`, { method: 'POST', body: form, signal: ctrl.signal, headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : null) } });
    if (!res.ok) {
      let message = `Try-on failed (${res.status})`;
      try { const m = (await res.json())?.error?.message; if (typeof m === 'string') message = m; } catch { /* generic message */ }
      throw new ApiError('HTTP', message, res.status);
    }
    const body = (await res.json()) as { data?: TryOnJob } & Partial<TryOnJob>;
    const job = body.data ?? (body as TryOnJob);
    if (!job?.jobId) throw new ApiError('PARSE', 'The try-on service returned an invalid response');
    return job;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (ctrl.signal.aborted && ctrl.signal.reason === 'timeout') throw new ApiError('TIMEOUT', 'The upload took too long. Please try again.');
    if (req.signal?.aborted) throw e;
    throw new ApiError('NETWORK', 'Couldn’t reach the try-on service.');
  } finally {
    clearTimeout(timer);
  }
}

export const getOutfitTryOn = (jobId: string, signal?: AbortSignal) =>
  commerceRequest<TryOnJob>(buildPath(ENDPOINTS.tryOn.outfitStatus, { jobId }), { signal });

/** Best-effort: asks the backend to delete the uploaded source photo. Never throws. */
export const deleteTryOnPhoto = (jobId: string) =>
  commerceRequest<unknown>(buildPath(ENDPOINTS.tryOn.outfitDeletePhoto, { jobId }), { method: 'DELETE' }).then(() => true, () => false);

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => { clearTimeout(t); reject(new ApiError('NETWORK', 'Cancelled')); });
  });

/** Upload, then poll until the job succeeds or fails (max ~2 min). Returns the generated image URL. */
export async function runOutfitTryOn(req: TryOnRequest, onJob?: (job: TryOnJob) => void): Promise<{ jobId: string; resultUrl: string }> {
  let job = await createOutfitTryOn(req);
  onJob?.(job);
  const deadline = Date.now() + 120000;
  while (job.status !== 'succeeded') {
    if (job.status === 'failed') throw new ApiError('HTTP', job.error || 'The try-on could not be generated. Please try another photo.');
    if (Date.now() > deadline) throw new ApiError('TIMEOUT', 'This is taking longer than expected. Please try again.');
    await wait(2500, req.signal);
    job = await getOutfitTryOn(job.jobId, req.signal);
    onJob?.(job);
  }
  if (!job.resultUrl) throw new ApiError('PARSE', 'The try-on service returned no image');
  return { jobId: job.jobId, resultUrl: job.resultUrl };
}
