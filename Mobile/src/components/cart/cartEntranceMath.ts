// // /** Static art constants for the empty-cart trolley illustration (TrolleyArt / TrolleyParts). */
// // export const WHEEL_R = 11;
// // export const WHEELS = [{ x: 50, y: 111 }, { x: 126, y: 111 }];
// // export const BAG_W = 30;
// // export const BAG_H = 38;
// export const WHEEL_R = 11;
// export const WHEELS = [{ x: 50, y: 111 }, { x: 126, y: 111 }];
// export const BAG_W = 30;
// export const BAG_H = 38;



export const BASE_W = 160;
export const BASE_H = 130;
export const VB_K = 1;

export const WHEEL_R = 11;
export const WHEELS = [
  { x: 50, y: 111 },
  { x: 126, y: 111 },
];

export const BAG_W = 30;
export const BAG_H = 38;

export function clamp01(value: number) {
  'worklet';
  return Math.max(0, Math.min(1, value));
}

function easeOut(value: number) {
  'worklet';
  const t = clamp01(value);
  return 1 - Math.pow(1 - t, 3);
}

function lerp(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}

export function pose(
  t: number,
  W: number,
  H: number,
  S: number,
  empty: number,
  emptyAnchor: number,
) {
  'worklet';

  const scale = S / BASE_W;
  const progress = clamp01(t / 600);
  const arrival = easeOut(clamp01(t / 300));
  const settle = clamp01((t - 300) / 300);
  const exit = easeOut(clamp01((t - 650) / 350));

  const startX = W + S;
  const endX = (W - S) / 2;
  const cx = lerp(startX, endX, arrival);

  const baseY = empty > 0 && emptyAnchor > 0
    ? emptyAnchor
    : H * 0.48;

  const hop = Math.sin(settle * Math.PI * 2) * 9 * (1 - settle);

  return {
    cx,
    cy: baseY + hop,
    opacity: 1 - exit,
    rotY: (1 - arrival) * -18,
    rotZ: (1 - arrival) * 8 + hop * 0.15,
    sc: scale * (1 - exit * 0.35),
    wheelDeg: progress * 360,
    hop,
  };
}

export function bagProgress(t: number, index: number) {
  'worklet';

  const start = 600 + index * 100;
  const sizeP = clamp01((t - start) / 400);

  return { sizeP };
}

export function bagFrame(
  t: number,
  index: number,
  W: number,
  H: number,
  S: number,
  empty: number,
  emptyAnchor: number,
  listTop: number,
  count: number,
  gutter: number,
) {
  'worklet';

  const progress = bagProgress(t, index).sizeP;
  const stagger = index * 100;
  const start = 600 + stagger;
  const end = 1000 + stagger;

  const p = clamp01((t - start) / (end - start));
  const eased = easeOut(p);

  const scale = S / BASE_W;
  const startX = W / 2 + (index - 1) * 35 * scale;
  const startY = H * 0.48 - 20 * scale;

  const columns = Math.max(1, Math.min(count, 3));
  const cardWidth = (W - gutter * 2 - (columns - 1) * 10) / columns;

  const targetX = gutter + cardWidth / 2 +
    index * (cardWidth + 10);

  const targetY = listTop + 65;

  const cx = lerp(startX, targetX, eased);
  const cy = lerp(startY, targetY, eased);

  const w = lerp(BAG_W * scale, cardWidth, eased);
  const h = lerp(BAG_H * scale, 150, eased);

  return {
    w,
    h,
    z: 10 - index,
    opacity: empty > 0 ? 1 - eased : 1,
    cx,
    cy,
    rot: lerp(index % 2 === 0 ? -8 : 8, 0, eased),
  };
}
