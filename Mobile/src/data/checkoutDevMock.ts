/**
 * DEVELOPMENT MOCK BACKEND for cart / address / coupon / checkout.
 *
 * Used ONLY when `isDevMock()` is true (no EXPO_PUBLIC_API_BASE_URL and a __DEV__ build).
 * It stands in for the real backend so the UI can be exercised end to end; every screen
 * that uses it shows a visible "Development mock data" banner.
 *
 *  - It is NEVER used when a backend URL is configured — a failing real API surfaces an error.
 *  - It can NOT produce payment success or a real order: initiatePayment/createOrder throw,
 *    and the only order it can return is the explicit `isDevPreview` object below.
 *  - The pricing/coupon rules here are throw-away dev rules, not business logic.
 */
import { ApiError } from '../services/apiClient';
import type { Address, AddressInput } from '../types/address';
import type { AddToCartInput, Cart, CartItem, Coupon, PriceBreakdown, SellerGroup } from '../types/cart';
import type { CheckoutSummary, CheckoutValidation, Order, PaymentMethod } from '../types/checkout';

const delay = (ms = 260) => new Promise((r) => setTimeout(r, ms));
const CURRENCY = 'INR';
const SELLERS = [
  { id: 'dev-seller-1', name: 'Dev Seller One' },
  { id: 'dev-seller-2', name: 'Dev Seller Two' },
];
const FREE_DELIVERY_AT = 999;
const DELIVERY_CHARGE = 79;

type Line = CartItem & { sellerId: string };
let lines: Line[] = [
  { id: 'dl1', productId: 'p1', sellerId: SELLERS[0].id, name: 'Floral Maxi Dress', brand: 'Demo Label', imageKey: 'prod-floral-dress', size: 'M', color: 'Rose', price: 2499, mrp: 3299, quantity: 1, maxQuantity: 5, inStock: true },
  { id: 'dl2', productId: 'p2', sellerId: SELLERS[0].id, name: 'Casual Jacket', brand: 'Demo Label', imageKey: 'prod-casual-jacket', size: 'L', color: 'Olive', price: 3199, mrp: 4299, quantity: 1, maxQuantity: 3, inStock: true },
  { id: 'dl3', productId: 'b5', sellerId: SELLERS[1].id, name: 'Everyday Sneakers', brand: 'Demo Studio', imageKey: 'cat-footwear', size: '9', color: 'White', price: 2999, mrp: 3999, quantity: 1, maxQuantity: 4, inStock: true },
];
let saved: Line[] = [];
let couponCode: string | null = null;
let addresses: Address[] = [];
let seq = 100;
const nextId = (p: string) => `${p}${++seq}`;

const COUPONS: (Coupon & { percent?: number; flat?: number; cap?: number; min: number })[] = [
  { code: 'WELCOME10', title: '10% off', description: 'Up to ₹300 off on orders above ₹999', percent: 10, cap: 300, min: 999 },
  { code: 'FLAT200', title: '₹200 off', description: 'Flat ₹200 off on orders above ₹1,999', flat: 200, min: 1999 },
  { code: 'BIGSAVE', title: '₹1,000 off', description: 'Flat ₹1,000 off on orders above ₹9,999', flat: 1000, min: 9999 },
];

const eta = () => {
  const d = new Date(Date.now() + 4 * 24 * 3600 * 1000);
  return `Delivery by ${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}`;
};

const subtotal = () => lines.reduce((s, l) => s + l.price * l.quantity, 0);
const couponDiscount = (): number => {
  const c = COUPONS.find((x) => x.code === couponCode);
  const sub = subtotal();
  if (!c || sub < c.min) return 0;
  return c.flat ?? Math.min(Math.round((sub * (c.percent ?? 0)) / 100), c.cap ?? Infinity);
};

function build(): Cart {
  const groups = new Map<string, SellerGroup>();
  for (const l of lines) {
    const seller = SELLERS.find((s) => s.id === l.sellerId)!;
    const g = groups.get(l.sellerId) ?? { sellerId: seller.id, sellerName: seller.name, items: [], delivery: { charge: 0, estimatedDelivery: eta(), freeDeliveryThreshold: FREE_DELIVERY_AT, amountToFreeDelivery: null } };
    const { sellerId: _s, ...item } = l;
    g.items.push({ ...item, discountPercent: l.mrp && l.mrp > l.price ? Math.round(((l.mrp - l.price) / l.mrp) * 100) : undefined });
    groups.set(l.sellerId, g);
  }
  let delivery = 0;
  groups.forEach((g) => {
    const sub = g.items.reduce((s, i) => s + i.price * i.quantity, 0);
    g.delivery.charge = sub >= FREE_DELIVERY_AT ? 0 : DELIVERY_CHARGE;
    g.delivery.amountToFreeDelivery = sub >= FREE_DELIVERY_AT ? null : FREE_DELIVERY_AT - sub;
    delivery += g.delivery.charge;
  });
  const totalMrp = lines.reduce((s, l) => s + (l.mrp ?? l.price) * l.quantity, 0);
  const sub = subtotal();
  const cd = couponDiscount();
  const pricing: PriceBreakdown = { totalMrp, productDiscount: totalMrp - sub, couponDiscount: cd, deliveryCharges: delivery, otherCharges: 0, payable: sub - cd + delivery, totalSavings: totalMrp - sub + cd };
  const applied = couponCode && cd > 0 ? COUPONS.find((c) => c.code === couponCode)! : null;
  return {
    id: 'dev-cart',
    currency: CURRENCY,
    sellers: [...groups.values()],
    savedForLater: saved.map(({ sellerId: _s, ...i }) => i),
    coupon: applied ? { code: applied.code, description: applied.description, discount: cd } : null,
    pricing: lines.length ? pricing : null,
    itemCount: lines.reduce((s, l) => s + l.quantity, 0),
  };
}

const httpErr = (status: number, serverCode: string, message: string) => new ApiError('HTTP', message, status, serverCode);

// ───────────── cart
export const devGetCart = async () => (await delay(), build());
export async function devAddToCart(input: AddToCartInput) {
  await delay();
  const snap = input.snapshot;
  if (!snap) throw httpErr(404, 'PRODUCT_NOT_FOUND', 'Dev mock has no catalogue: pass a product snapshot.');
  const qty = input.quantity ?? 1;
  const existing = lines.find((l) => l.productId === input.productId && l.size === input.size && l.color === input.color);
  if (existing) existing.quantity = Math.min(existing.quantity + qty, existing.maxQuantity ?? 10);
  else
    lines.push({
      id: nextId('dl'), productId: input.productId, sellerId: SELLERS[Math.abs(hash(input.productId)) % SELLERS.length].id, name: snap.name, brand: 'Demo Label',
      imageUrl: snap.imageUrl, imageKey: snap.imageKey, size: input.size, color: input.color, price: snap.price,
      mrp: Math.round((snap.price * 1.3) / 10) * 10, quantity: qty, maxQuantity: 5, inStock: true,
    });
  return build();
}
export async function devUpdateItem(itemId: string, quantity: number) {
  await delay();
  const l = lines.find((x) => x.id === itemId);
  if (!l) throw httpErr(404, 'ITEM_NOT_FOUND', 'Item is no longer in your bag.');
  if (quantity > (l.maxQuantity ?? 10)) throw httpErr(409, 'QTY_LIMIT', `Only ${l.maxQuantity} available for this item.`);
  l.quantity = Math.max(1, quantity);
  return build();
}
export async function devRemoveItem(itemId: string) {
  await delay();
  lines = lines.filter((l) => l.id !== itemId);
  saved = saved.filter((l) => l.id !== itemId);
  return build();
}
export async function devClearCart() {
  await delay();
  lines = [];
  couponCode = null;
  return build();
}
export async function devSaveForLater(itemId: string) {
  await delay();
  const l = lines.find((x) => x.id === itemId);
  if (l) {
    lines = lines.filter((x) => x.id !== itemId);
    saved.unshift(l);
  }
  return build();
}
export async function devMoveToCart(itemId: string) {
  await delay();
  const l = saved.find((x) => x.id === itemId);
  if (l) {
    saved = saved.filter((x) => x.id !== itemId);
    lines.push(l);
  }
  return build();
}

// ───────────── coupons
export async function devAvailableCoupons(): Promise<Coupon[]> {
  await delay();
  const sub = subtotal();
  return COUPONS.map(({ code, title, description, min }) => ({
    code, title, description, ineligibleReason: sub >= min ? null : `Add ₹${(min - sub).toLocaleString('en-IN')} more to use this`,
  }));
}
export async function devApplyCoupon(code: string) {
  await delay();
  const c = COUPONS.find((x) => x.code === code.trim().toUpperCase());
  if (!c) throw httpErr(422, 'COUPON_INVALID', 'This coupon code isn’t valid.');
  if (subtotal() < c.min) throw httpErr(422, 'COUPON_MIN_NOT_MET', `Add ₹${(c.min - subtotal()).toLocaleString('en-IN')} more to use ${c.code}.`);
  couponCode = c.code;
  return { cart: build(), message: `${c.code} applied` };
}
export async function devRemoveCoupon() {
  await delay();
  couponCode = null;
  return { cart: build() };
}

// ───────────── addresses
export const devGetAddresses = async () => (await delay(), [...addresses]);
export async function devAddAddress(input: AddressInput) {
  await delay();
  const a: Address = { ...input, id: nextId('da'), isDefault: addresses.length === 0 || !!input.isDefault };
  if (a.isDefault) addresses = addresses.map((x) => ({ ...x, isDefault: false }));
  addresses = [...addresses, a];
  return a;
}
export async function devUpdateAddress(id: string, input: AddressInput) {
  await delay();
  const cur = addresses.find((a) => a.id === id);
  if (!cur) throw httpErr(404, 'ADDRESS_NOT_FOUND', 'Address not found.');
  const next = { ...cur, ...input, id, isDefault: input.isDefault ?? cur.isDefault };
  addresses = addresses.map((a) => (a.id === id ? next : next.isDefault ? { ...a, isDefault: false } : a));
  return next;
}
export async function devDeleteAddress(id: string) {
  await delay();
  const wasDefault = addresses.find((a) => a.id === id)?.isDefault;
  addresses = addresses.filter((a) => a.id !== id);
  if (wasDefault && addresses[0]) addresses[0] = { ...addresses[0], isDefault: true };
}
export async function devSetDefaultAddress(id: string) {
  await delay();
  addresses = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
  return [...addresses];
}

// ───────────── checkout / payment / orders
export async function devCheckoutSummary(addressId: string): Promise<CheckoutSummary> {
  await delay();
  const address = addresses.find((a) => a.id === addressId);
  if (!address) throw httpErr(404, 'ADDRESS_NOT_FOUND', 'Select a delivery address.');
  const cart = build();
  if (!cart.pricing) throw httpErr(409, 'CART_EMPTY', 'Your bag is empty.');
  const cod = cart.pricing.payable <= 5000;
  return { address, sellers: cart.sellers, coupon: cart.coupon, pricing: cart.pricing, currency: CURRENCY, codEligible: cod, codUnavailableReason: cod ? null : 'Cash on Delivery is available up to ₹5,000.' };
}
export async function devValidateCheckout(): Promise<CheckoutValidation> {
  await delay(150);
  const issues = lines.filter((l) => !l.inStock).map((l) => ({ itemId: l.id, code: 'OUT_OF_STOCK', message: `${l.name} is out of stock.` }));
  return { valid: issues.length === 0 && lines.length > 0, issues };
}
export async function devPaymentMethods(codEligible: boolean): Promise<PaymentMethod[]> {
  await delay(150);
  return [
    { id: 'upi', label: 'UPI', description: 'Google Pay, PhonePe, Paytm & more', available: true },
    { id: 'credit_card', label: 'Credit Card', description: 'Visa, Mastercard, RuPay, Amex', available: true },
    { id: 'debit_card', label: 'Debit Card', description: 'All major banks', available: true },
    { id: 'net_banking', label: 'Net Banking', description: 'Pay via your bank', available: true },
    { id: 'cod', label: 'Cash on Delivery', description: 'Pay when your order arrives', available: codEligible, unavailableReason: codEligible ? null : 'Not available for this order' },
  ];
}
/** The ONLY order the mock can return: a labelled preview of the confirmation screen. Not a placed order. */
export async function devPreviewOrder(addressId: string): Promise<Order> {
  const s = await devCheckoutSummary(addressId);
  return {
    orderId: 'DEV-PREVIEW', status: 'preview', paymentStatus: 'pending', address: s.address, sellers: s.sellers,
    pricing: s.pricing, currency: s.currency, estimatedDelivery: s.sellers[0]?.delivery.estimatedDelivery, isDevPreview: true,
  };
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
