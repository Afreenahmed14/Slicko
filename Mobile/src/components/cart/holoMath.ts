import { clamp01, easeInOut, easeOutCubic } from '../explore/entranceMath';

/**
 * Timeline of the holographic cart entry (ms). All functions are worklets (UI thread).
 *   0–220      Stage 1  scrim fades in, projection disc + beam appear, cart portal materialises
 *   220–~800   Stage 2  real products rise from the disc (staggered), scan-in, float in 3D
 *   780–~1400  Stage 3  products arc into the cart one by one; cart pulses per arrival, then a confirmation bounce
 *   fadeStart+ Stage 4  holo + scrim dissolve, revealing the real Cart page that was already laid out beneath
 */
export const S1 = 220;
export const MAX_PRODUCTS = 5;
export const EMERGE_STAGGER = 55;
export const EMERGE_DUR = 380;
export const FLY_START = 780;
export const FLY_STAGGER = 60;
export const FLY_DUR = 380;

export const TILE_W = 84;
export const TILE_H = 108;
export const CART_W = 176;
export const CART_K = CART_W / 160;
export const CART_H = (CART_W * 130) / 160;
/** Cart art-space (160×130) points: the opening's centre and where products come to rest inside. */
export const OPEN_ART = { x: 82, y: 40 };
export const REST_ART = { x: 82, y: 58 };

export type Geo = { W: number; H: number; ox: number; oy: number; cx: number; cy: number; tx: number; ty: number };

export function makeGeo(W: number, H: number): Geo {
  const cx = W / 2;
  const cy = H * 0.7;
  return { W, H, ox: W / 2, oy: H * 0.53, cx, cy, tx: cx + (REST_ART.x - 80) * CART_K, ty: cy + (REST_ART.y - 65) * CART_K };
}

export function holoTiming(n: number) {
  'worklet';
  const lastArrive = FLY_START + Math.max(0, n - 1) * FLY_STAGGER + FLY_DUR;
  const fadeStart = lastArrive + 120;
  return { lastArrive, fadeStart, total: fadeStart + 260 };
}

const lerp = (a: number, b: number, k: number) => {
  'worklet';
  return a + (b - a) * k;
};
const frac = (x: number) => {
  'worklet';
  return x - Math.floor(x);
};

/** Where product i floats (a shallow arch; centre item largest/highest). */
export function fanSlot(i: number, n: number, W: number, H: number) {
  'worklet';
  const k = i - (n - 1) / 2;
  const sp = n <= 1 ? 0 : Math.min(86, (W - 56 - TILE_W) / (n - 1));
  const base = n === 1 ? 1.45 : n === 2 ? 1.2 : n === 3 ? 1.08 : 1;
  return { x: W / 2 + k * sp, y: H * 0.34 + 7 * k * k, s: base * (1 - 0.06 * Math.abs(k)), ry: -k * 9, z: 10 - Math.round(Math.abs(k) * 2), k };
}

export function stageFrame(t: number, n: number) {
  'worklet';
  const { fadeStart } = holoTiming(n);
  const fade = easeInOut(clamp01((t - fadeStart) / 260));
  return {
    fade,
    scrim: easeOutCubic(clamp01(t / 220)) * 0.9 * (1 - fade),
    disc: easeOutCubic(clamp01((t - 60) / 240)) * (1 - clamp01((t - 800) / 260)) * (1 - fade),
    beam: clamp01((t - 120) / 200) * (1 - clamp01((t - 700) / 260)) * (1 - fade),
    scan: easeInOut(clamp01((t - S1) / 480)),
  };
}

/** One product's frame: emerge from the disc → float → curved flight into the cart. */
export function productFrame(t: number, i: number, n: number, g: Geo) {
  'worklet';
  const slot = fanSlot(i, n, g.W, g.H);
  const em = clamp01((t - (S1 + i * EMERGE_STAGGER)) / EMERGE_DUR);
  const emE = easeOutCubic(em);
  const u = clamp01((t - (FLY_START + i * FLY_STAGGER)) / FLY_DUR);
  const uE = easeInOut(u);
  const bob = Math.sin(t / 240 + i * 1.3) * 5 * em * (1 - u);
  // float position (rises from the disc)
  const fx = lerp(g.ox, slot.x, easeInOut(em));
  const fy = lerp(g.oy, slot.y, emE) + bob;
  // quadratic Bézier from the floating point to the cart's rest point, swinging outward and up first
  const side = Math.abs(slot.x - g.tx) < 8 ? (i % 2 ? 1 : -1) * 36 : (slot.x - g.tx) * 0.35;
  const cx = slot.x + side;
  const cy = slot.y - 60;
  const a = (1 - uE) * (1 - uE);
  const b = 2 * (1 - uE) * uE;
  const c = uE * uE;
  const px = u > 0 ? a * fx + b * cx + c * g.tx : fx;
  const py = u > 0 ? a * fy + b * cy + c * g.ty : fy;
  const sFloat = lerp(0.35, slot.s, emE);
  const spin = (i % 2 ? 1 : -1) * 26 * uE;
  return {
    x: px,
    y: py,
    scale: lerp(sFloat, 0.12, Math.pow(uE, 1.2)),
    rotY: slot.ry * (1 - uE) + Math.sin(t / 420 + i) * 6 * em * (1 - u),
    rotX: -6 * (1 - uE) + 12 * uE,
    rotZ: spin,
    opacity: clamp01(em * 3) * (1 - clamp01((u - 0.82) / 0.18)),
    scan: easeOutCubic(clamp01(em / 0.85)),
    /** 1 while "projected" (tinted/scanlined), settling to a lighter hologram tint once solid. */
    tint: 1 - 0.55 * clamp01((em - 0.5) / 0.5),
    glow: 0.5 + 0.5 * em + 0.5 * Math.sin(u * Math.PI),
    z: slot.z,
    arrive: u >= 1,
  };
}

/** Cart portal: materialises, pulses on each arrival, bounces once after the last, then dissolves. */
export function cartFrame(t: number, n: number) {
  'worklet';
  const { lastArrive, fadeStart } = holoTiming(n);
  const appear = easeOutCubic(clamp01((t - 140) / 320));
  const b = clamp01((t - lastArrive) / 260);
  const bounce = Math.sin(b * Math.PI) * (1 - 0.5 * b);
  let pulse = 0;
  for (let i = 0; i < n; i++) {
    const d = t - (FLY_START + i * FLY_STAGGER + FLY_DUR);
    if (d >= 0) pulse = Math.max(pulse, 1 - clamp01(d / 240));
  }
  const fade = easeInOut(clamp01((t - fadeStart) / 260));
  return {
    opacity: appear * (1 - fade),
    scale: (0.82 + 0.18 * appear) * (1 + 0.09 * bounce + 0.02 * pulse),
    lift: -7 * bounce,
    pulse: Math.min(1, pulse + bounce * 0.8),
    glow: (0.45 + 0.55 * Math.min(1, pulse + bounce)) * appear * (1 - fade),
  };
}

/** Restrained rising particles around the beam (deterministic, no per-frame allocation). */
export function particle(t: number, j: number, g: Geo, beam: number) {
  'worklet';
  const x = g.ox + (frac(Math.sin(j * 12.9898) * 43758.5453) - 0.5) * 120;
  const speed = 0.05 + frac(Math.sin(j * 78.233) * 12345.67) * 0.06;
  const prog = frac(frac(j * 0.371) + (t * speed) / 220);
  return { x, y: g.oy - prog * (g.oy - g.H * 0.3), o: Math.sin(prog * Math.PI) * 0.65 * beam, size: 2 + (j % 3) };
}
