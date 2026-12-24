import { Dress, Handbag, Hoodie, Sneaker, Sunglasses, Watch } from './FashionObjects';

/** Swap any entry for a PNG/WebP/GLB-backed component to upgrade the art without touching the animation. */
export const FashionObjectsArt = { dress: Dress, hoodie: Hoodie, sneaker: Sneaker, handbag: Handbag, shades: Sunglasses, watch: Watch } as const;
