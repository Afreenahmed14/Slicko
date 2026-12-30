import { request, tokenStore } from './client';
import { setServerDeliveryFee } from '../utils';
import { ENDPOINTS as E, PAYMENT_METHOD } from '../config';
import { getProducts as getBackendProducts, getProductById as getBackendProductById } from '../api';

const unwrap = b => (b && typeof b === 'object' && !Array.isArray(b) && b.data !== undefined ? b.data : b);
const toList = b => {
  const d = unwrap(b);
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') return d.products || d.items || d.orders || d.addresses || d.returns || d.campaigns || d.collections || d.offers || d.brands || d.docs || d.results || [];
  return [];
};
const clean = obj => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ''));
export const isBackendId = id => /^[a-f\d]{24}$/i.test(String(id || '')); // MongoDB ObjectId

// ---- Normalisers: tolerate common backend field names -------------------
export function normProduct(p = {}) {
  const price = Number(p.price ?? p.salePrice ?? p.sellingPrice ?? 0);
  const orig = Number(p.originalPrice ?? p.mrp ?? p.compareAtPrice ?? 0) || price;
  let discount = Number(p.discountPercentage ?? p.discountPercent ?? p.discount ?? 0);
  if (!discount && orig > price) discount = Math.round((1 - price / orig) * 100);
  const imageUrl = value => typeof value === 'string' ? value : (value?.url || value?.secure_url || '');
  const rawImages = Array.isArray(p.images) && p.images.length ? p.images : [p.thumbnail || p.image].filter(Boolean);
  const images = rawImages.map(imageUrl).filter(Boolean);
  const primaryImage = Array.isArray(p.images) ? p.images.find(image => image?.isPrimary) : null;
  const primaryUrl = imageUrl(primaryImage) || images[0] || imageUrl(p.thumbnail) || imageUrl(p.image);
  const stock = p.stock ?? p.quantity ?? p.countInStock;
  return {
    id: p._id || p.id,
    title: p.name || p.title || 'Product',
    description: p.description || '',
    brand: p.brand || '',
    category: typeof p.category === 'object' ? p.category?.name : p.category || '',
    price, originalPrice: orig, discount,
    image: primaryUrl, images,
    sizes: p.sizes || p.variants?.map?.(v => v.size).filter(Boolean) || [],
    stock: stock === undefined ? undefined : Number(stock),
    inStock: p.inStock ?? (stock === undefined ? true : Number(stock) > 0),
    rating: p.rating ?? p.averageRating ?? p.ratings?.average,
    reviews: p.numReviews ?? p.reviewCount ?? p.ratingsCount ?? p.ratings?.count,
    createdAt: p.createdAt,
  };
}

// Product shape used by the storefront UI (ProductCard, Product page, Cart…).
export function toUiProduct(p = {}) {
  const n = normProduct(p);
  const sub = (typeof p.subcategory === 'string' && p.subcategory) || (typeof p.subCategory === 'string' && p.subCategory) || p.subCategory?.name || n.category;
  return {
    id: n.id, title: n.title, description: n.description, price: n.price, originalPrice: n.originalPrice,
    rating: n.rating ? Number(n.rating) : undefined, stock: n.stock, brand: n.brand || 'SLICKO',
    discountPercentage: n.discount, category: sub || n.category, subcategory: sub || n.category,
    parentCategory: n.category, collections: Array.isArray(p.collections) ? p.collections : [],
    sizes: n.sizes, thumbnail: n.image, images: n.images,
  };
}

export function normCartItem(i = {}) {
  const prod = normProduct(i.product && typeof i.product === 'object' ? i.product : { _id: i.product, ...i });
  return {
    lineId: i._id || i.id || prod.id,
    product: { ...prod, price: Number(i.price ?? prod.price) },
    quantity: Number(i.quantity ?? 1),
    size: i.size || i.variant || '',
  };
}
// Cart line in the storefront's store shape: product fields + quantity.
export function toUiCartLine(i = {}) {
  const src = i.product && typeof i.product === 'object' ? i.product : { _id: i.product || i.productId, ...i };
  const base = toUiProduct({ ...src, price: i.price ?? i.unitPrice ?? src.price, name: src.name || src.title || i.name || i.title, image: src.image || i.image || i.imageUrl });
  return { ...base, id: base.id || String(i.product || i.productId || ''), quantity: Number(i.quantity ?? 1) };
}

export function normUser(u = {}) {
  return {
    id: u._id || u.id,
    name: u.name || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email,
    firstName: u.firstName, lastName: u.lastName,
    email: u.email, phone: u.phone || '', role: u.role || 'customer',
  };
}

// Backend address ⇄ storefront address form. Adjust the two mappers if the backend
// addAddress/updateAddress schema uses different field names.
export function normAddress(a = {}) {
  return {
    id: a._id || a.id,
    name: a.fullName || a.name || '',
    phone: a.phone || a.mobile || '',
    altPhone: a.altPhone || a.alternatePhone || '',
    pincode: a.pincode || a.postalCode || a.zip || '',
    state: a.state || '', city: a.city || '',
    house: a.house || a.line1 || a.addressLine1 || '',
    area: a.area || a.line2 || a.addressLine2 || '',
    landmark: a.landmark || '',
    type: a.type || a.label || 'Home',
    isDefault: !!(a.isDefault ?? a.default),
  };
}
export const toAddressPayload = a => clean({
  fullName: a.name, phone: a.phone, postalCode: a.pincode, state: a.state, city: a.city,
  line1: a.house || a.area, line2: a.area, landmark: a.landmark, label: a.type, isDefault: !!a.isDefault,
});

// Order status → storefront stage (0 Confirmed · 1 Packed · 2 Shipped · 3 Delivered).
const STAGE_BY_STATUS = {
  pending: 0, placed: 0, created: 0, confirmed: 0, accepted: 0, payment_pending: 0, paid: 0,
  processing: 1, packed: 1, ready_to_ship: 1,
  shipped: 2, picked_up: 2, in_transit: 2, out_for_delivery: 2,
  delivered: 3, completed: 3,
};
export function normOrder(o = {}) {
  const status = String(o.status || o.orderStatus || '').toLowerCase().replace(/[\s-]+/g, '_');
  const payMethod = String(o.paymentMethod || o.payment?.method || '').toLowerCase();
  const payStatus = String(o.paymentStatus || o.payment?.status || '').toLowerCase();
  const items = (o.items || o.orderItems || []).map(i => {
    const p = i.product && typeof i.product === 'object' ? i.product : {};
    const ui = toUiProduct({ ...p, name: i.productName || i.name || i.title || p.name || p.title, price: i.price ?? i.unitPrice ?? p.price, image: i.image || i.thumbnail || p.image });
    return { ...ui, id: ui.id || String(i.product || i.productId || ''), orderItemId: i._id || i.id, quantity: Number(i.quantity ?? 1), selectedSize: i.size || '' };
  });
  const a = o.shippingAddress || o.address;
  const address = typeof a === 'string' ? a : a ? [a.house || a.line1, a.area || a.line2, a.city, a.state].filter(Boolean).join(', ') + (a.pincode ? ` - ${a.pincode}` : '') : '';
  const shipments = o.shipments || (o.shipment ? [o.shipment] : []);
  const returned = /return/.test(status) || !!o.returnRequestedAt;
  return {
    id: o._id || o.id, orderNumber: o.orderNumber || o.orderId || '',
    items, total: Number(o.totalAmount ?? o.total ?? o.grandTotal ?? o.amount ?? 0),
    discount: Number(o.discount ?? 0),
    status, backend: true, backendStatus: status,
    cancelled: /cancel/.test(status),
    returnRequested: returned ? (o.returnRequestedAt || o.updatedAt || o.createdAt) : null,
    paymentMethod: payMethod, paymentStatus: payStatus,
    payment: payMethod === 'cod' ? 'Cash on Delivery' : payMethod ? 'Online payment' : '',
    awaitingPayment: payMethod !== 'cod' && payMethod !== '' && !['paid', 'captured', 'success', 'completed'].includes(payStatus) && !/cancel/.test(status),
    address, createdAt: o.createdAt, updatedAt: o.updatedAt,
    expectedDelivery: o.expectedDelivery || o.estimatedDelivery || o.expectedDeliveryDate,
    trackingId: o.trackingNumber || shipments[0]?.trackingNumber || '',
    shipments,
  };
}
export const stageFromStatus = status => (status in STAGE_BY_STATUS ? STAGE_BY_STATUS[status] : 0);

// ---- Auth ----------------------------------------------------------------
function takeAuth(b) {
  const d = unwrap(b) || {};
  const token = d.accessToken || d.token || b?.accessToken || b?.token;
  if (token) tokenStore.set(token);
  return normUser(d.user || d.customer || d);
}
export const auth = {
  // POST /auth/register  { firstName, lastName?, email, phone?, password }
  register: ({ firstName, lastName, email, phone, password }) =>
    request(E.register, { method: 'POST', auth: false, body: clean({ firstName, lastName, email, phone, password }) }).then(takeAuth),
  // POST /auth/login  { email, password }
  login: ({ email, password }) => request(E.login, { method: 'POST', auth: false, body: { email, password } }).then(takeAuth),
  // POST /auth/refresh  (cookie only)
  refresh: () => request(E.refresh, { method: 'POST', auth: false, retry: false }).then(b => {
    const d = unwrap(b) || {}; const token = d.accessToken || d.token; if (token) tokenStore.set(token); return !!token;
  }),
  // POST /auth/logout  — always clear the local token, even if the call fails
  logout: () => request(E.logout, { method: 'POST', auth: false }).catch(() => {}).finally(() => tokenStore.clear()),
  // POST /auth/logout-all  (revokes every session)
  logoutAll: () => request(E.logoutAll, { method: 'POST' }).finally(() => tokenStore.clear()),
  // POST /auth/forgot-password  { email }
  forgot: email => request(E.forgotPassword, { method: 'POST', auth: false, body: { email } }),
  // POST /auth/reset-password  { token (64 hex chars), password }
  reset: ({ token, password }) => request(E.resetPassword, { method: 'POST', auth: false, body: { token, password } }),
  me: () => request(E.me).then(b => normUser(unwrap(b)?.user || unwrap(b))),
};

// ---- Profile: addresses + password ---------------------------------------
export const account = {
  addresses: () => request(E.addresses).then(b => toList(b).map(normAddress)),
  // POST /users/me/addresses
  addAddress: addr => request(E.addresses, { method: 'POST', body: toAddressPayload(addr) }).then(b => {
    const d = unwrap(b); const saved = d?.addresses ? d.addresses[d.addresses.length - 1] : d?.address || d; return saved && (saved._id || saved.id) ? normAddress(saved) : null;
  }),
  updateAddress: (id, addr) => request(E.address(id), { method: 'PATCH', body: toAddressPayload(addr) }),
  deleteAddress: id => request(E.address(id), { method: 'DELETE' }),
  // POST /users/me/password  — field names follow the usual changePassword schema; confirm against the backend.
  changePassword: ({ currentPassword, newPassword }) => request(E.changePassword, { method: 'POST', body: { currentPassword, newPassword } }),
};

export const profile = {
  // PATCH /users/me — the backend accepts only these three fields
  update: ({ firstName, lastName, phone }) => request(E.me, { method: 'PATCH', body: { firstName, lastName, phone } }).then(b => normUser(unwrap(b)?.user || unwrap(b))),
};
export const notifications = {
  list: () => request('/notifications?limit=50').then(b => unwrap(b)?.notifications || []),
  read: id => request(`/notifications/${id}/read`, { method: 'PATCH' }),
};

export const reviews = {
  list: productId => request(`/products/${productId}/reviews?limit=50`, { auth: false }).then(unwrap),
};
export const reels = {
  list: () => request('/explore/reels?limit=30').then(b => { const d = unwrap(b); return Array.isArray(d) ? d : d?.items || d?.reels || []; }),
  like: (id, on) => request(`/explore/reels/${id}/like`, { method: on ? 'POST' : 'DELETE' }),
};

// ---- Catalogue -----------------------------------------------------------
export const products = {
  // Customer storefront catalogue: use the shared SLICKO backend catalogue.
  // The backend loader handles category population and pagination; this layer
  // preserves the existing storefront filters and response shape.
  list: async (query = {}) => {
    let rows = await getBackendProducts();
    const search = String(query.search || query.q || '').trim().toLowerCase();
    const category = String(query.category || '').trim().toLowerCase();

    if (search) {
      rows = rows.filter(p =>
        `${p.title} ${p.description} ${p.brand} ${p.category} ${p.parentCategory}`
          .toLowerCase().includes(search)
      );
    }
    if (category) {
      const strictDepartment = category === "men's clothing" || category === "women's clothing";
      rows = strictDepartment
        ? rows.filter(p => String(p.parentCategory || '').trim().toLowerCase() === category)
        : rows.filter(p =>
            [p.category, p.subcategory, p.parentCategory, ...(p.collections || [])]
              .some(v => String(v || '').toLowerCase().includes(category))
          );
    }
    if (query.deals) rows = rows.filter(p => Number(p.discountPercentage || 0) > 0);

    const sort = String(query.sort || '');
    if (sort === 'price' || sort === 'price-low') rows.sort((a, b) => a.price - b.price);
    else if (sort === '-price' || sort === 'price-high') rows.sort((a, b) => b.price - a.price);
    else if (sort === '-discountPercentage' || sort === 'discount') {
      rows.sort((a, b) => Number(b.discountPercentage || 0) - Number(a.discountPercentage || 0));
    } else if (sort === 'rating') {
      rows.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }

    const total = rows.length;
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.max(1, Number(query.limit || 12));
    const raw = rows.slice((page - 1) * limit, page * limit);
    return {
      items: raw.map(p => ({ ...normProduct(p), _raw: p })),
      raw,
      total,
      pagination: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },
  get: async id => {
    const p = await getBackendProductById(id);
    return { ...normProduct(p), _raw: p };
  },
};

// Seller/admin product management (multipart/form-data — never JSON). Not used by customer screens.
export const sellerProducts = {
  // POST /products  fields + images[] (max 8)
  create: (fields, files = []) => {
    const form = new FormData();
    Object.entries(clean(fields)).forEach(([k, v]) => form.append(k, typeof v === 'object' ? JSON.stringify(v) : v));
    Array.from(files).slice(0, 8).forEach(f => form.append('images', f));
    return request(E.products, { method: 'POST', form });
  },
  // POST /products/:productId/images  images[] (max 8)
  addImages: (productId, files = []) => {
    const form = new FormData();
    Array.from(files).slice(0, 8).forEach(f => form.append('images', f));
    return request(E.productImages(productId), { method: 'POST', form });
  },
};

// ---- Cart (keyed by productId) -------------------------------------------
export const cart = {
  get: () => request(E.cart).then(b => {
    const d = unwrap(b); const raw = d?.cart || d;
    const lines = Array.isArray(raw?.items) ? raw.items : toList(b);
    const pricing = raw?.pricing || null;
    setServerDeliveryFee(Number(pricing?.deliveryCharges ?? raw?.deliveryFee ?? 0));
    return { items: lines.map(toUiCartLine), pricing, savedForLater: (raw?.savedForLater || []).map(toUiCartLine) };
  }),
  // POST /cart/items  { productId, quantity }
  add: (productId, quantity = 1) => request(E.cartAdd, { method: 'POST', body: { productId, quantity } }),
  update: (productId, quantity) => request(E.cartItem(productId), { method: 'PATCH', body: { quantity } }),
  remove: productId => request(E.cartItem(productId), { method: 'DELETE' }),
  clear: () => request(E.cart, { method: 'DELETE' }),
};

// ---- Wishlist ------------------------------------------------------------
export const wishlist = {
  get: () => request(E.wishlist).then(b => {
    const d = unwrap(b);
    return toList(d?.wishlist?.products ? d.wishlist.products : d?.products ? d.products : d?.items ? d.items : d?.wishlist?.items ? d.wishlist.items : b)
      .map(x => toUiProduct(x.product && typeof x.product === 'object' ? x.product : x));
  }),
  // POST /wishlist/items  { productId }
  add: productId => request(E.wishlistAdd, { method: 'POST', body: { productId } }),
  remove: productId => request(E.wishlistItem(productId), { method: 'DELETE' }),
  clear: () => request(E.wishlist, { method: 'DELETE' }),
};

// ---- Orders / payments / tracking / returns -------------------------------
export const orders = {
  summary: addressId => request(E.checkoutSummary, { method: 'POST', body: { addressId } }).then(b => {
    const p = unwrap(b)?.pricing;
    return p ? { subtotal: p.payable - p.deliveryCharges, discount: p.couponDiscount, deliveryFee: p.deliveryCharges, total: p.payable } : null;
  }),
  // POST /orders  { addressId, paymentMethod, saveAddress }  + Idempotency-Key header
  create: ({ addressId, online, saveAddress = false }, idempotencyKey) =>
    request(E.orders, {
      method: 'POST',
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
      body: { addressId, paymentMethod: online ? PAYMENT_METHOD.online : PAYMENT_METHOD.cod, saveAddress },
    }).then(b => { const d = unwrap(b); return normOrder(d?.order || d); }),
  mine: () => request(E.orders).then(b => toList(b).map(normOrder)),
  get: id => request(E.order(id)).then(b => { const d = unwrap(b); return normOrder(d?.order || d); }),
  // POST /orders/:orderId/cancel  { reason } — cancelOrder schema not documented; confirm field names.
  cancel: (id, reason = 'Cancelled by customer') => request(E.orderCancel(id), { method: 'POST', body: { reason } }),
  track: id => request(E.trackOrder(id)).then(unwrap),
};

export const payments = {
  // POST /payments/orders/:orderId/razorpay → { keyId, gatewayOrderId, amount, currency }
  createRazorpay: orderId => request(E.razorpayOrder(orderId), { method: 'POST', body: {} }).then(b => { const d = unwrap(b); return d?.payment || d; }),
  // POST /payments/orders/:orderId/verify  { razorpay_order_id, razorpay_payment_id, razorpay_signature }
  verify: (orderId, r) => request(E.razorpayVerify(orderId), {
    method: 'POST',
    body: { razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature },
  }),
};

export const returns = {
  mine: () => request(E.myReturns).then(b => toList(b)),
  eligibility: orderId => request(E.returnEligibility(orderId)).then(unwrap),
  // POST /returns/orders/:orderId  { reason, customerNote, items: [{ orderItemId, quantity }] }
  create: (orderId, { reason, customerNote, items }) =>
    request(E.returnCreate(orderId), { method: 'POST', body: clean({ reason, customerNote, items }) }),
};

// ======================= Homepage content =======================
const img = v => (v && typeof v === 'object' ? v.url || v.secure_url || '' : v || '');
const flagOn = (...vals) => vals.every(v => v === undefined || v === null || v === true || ['published', 'active', 'enabled'].includes(v));
const ts = v => (v ? new Date(v).getTime() : null);

// Product is shown only if the backend does not mark it inactive/unpublished.
export const isLiveProduct = p => !(p._raw?.isActive === false || p._raw?.isPublished === false || ['draft', 'unpublished', 'inactive', 'archived'].includes(p._raw?.status));
const normProd2 = p => ({ ...normProduct(p), _raw: p });

export function normCollection(c = {}) {
  return { id: c._id || c.id, name: c.name || c.title, slug: c.slug, image: img(c.imageUrl || c.image || c.coverImage),
    order: Number(c.displayOrder ?? c.order ?? 0), live: flagOn(c.isPublished, c.published, c.status) && flagOn(c.showOnHomepage, c.homepageVisible, c.homepage) };
}
export function normCampaign(c = {}) {
  const discount = Number(c.discountPercentage ?? c.discount ?? 0);
  return { id: c._id || c.id, title: c.title || c.name, description: c.description || c.subtitle || '', eyebrow: c.eyebrow || c.tagline || '',
    badge: c.badgeText || (discount ? `UP TO ${discount}% OFF` : ''), discount, image: img(c.desktopImage || c.image || c.imageUrl), mobileImage: img(c.mobileImage),
    ctaText: c.ctaText || c.buttonText || 'Shop Now', ctaLink: c.ctaLink || c.destination || c.link || '/new-arrivals',
    placement: c.placement || c.position || 'hero', priority: Number(c.priority ?? 0), startsAt: ts(c.startsAt || c.startDate), endsAt: ts(c.endsAt || c.endDate),
    live: flagOn(c.isActive, c.isPublished, c.published, c.status) };
}
export const campaignActive = (c, now = Date.now()) => c.live && (!c.startsAt || c.startsAt <= now) && (!c.endsAt || c.endsAt > now);
export function normOffer(o = {}) {
  const d = Number(o.discountPercentage ?? o.discount ?? 0);
  return { id: o._id || o.id, name: o.name || o.title, description: o.description || '', discount: d, image: img(o.bannerImage || o.image),
    ctaLink: o.ctaLink || `/deals`, startsAt: ts(o.startsAt || o.startDate), endsAt: ts(o.endsAt || o.endDate),
    live: flagOn(o.isActive, o.isPublished, o.published, o.status) && flagOn(o.showOnHomepage, o.homepageVisible),
    products: (o.products || []).map(x => normProd2(x.product && typeof x.product === 'object' ? x.product : x)) };
}
export const offerActive = (o, now = Date.now()) => o.live && (!o.startsAt || o.startsAt <= now) && (!o.endsAt || o.endsAt > now);
export function normBrand(b = {}) {
  return { id: b._id || b.id, name: b.name, logo: img(b.logo || b.image), link: b.slug ? `/new-arrivals?brand=${encodeURIComponent(b.name)}` : '/new-arrivals',
    order: Number(b.displayOrder ?? b.order ?? 0), live: flagOn(b.isPublished, b.published, b.status) };
}

export const home = {
  collections: async () => [
    { id: 'men', name: 'Men', slug: 'Men', image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=900' },
    { id: 'women', name: 'Women', slug: 'Women', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900' },
    { id: 'kids', name: 'Kids', slug: 'Kids', image: 'https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=900' },
    { id: 'footwear', name: 'Footwear', slug: 'Footwear', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900' },
    { id: 'bags', name: 'Bags', slug: 'Bags', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900' },
    { id: 'beauty', name: 'Beauty', slug: 'Beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900' },
  ],
  campaigns: async () => toList(await request(E.campaigns, { auth: false })).map(normCampaign),
  offers: async () => toList(await request(E.offers, { auth: false })).map(normOffer),
  brands: async () => toList(await request(E.brands, { auth: false })).map(normBrand),
  trending: async () => (await getLocalProducts()).slice(0, 12).map(normProd2),
  bestSellers: async () => (await getLocalProducts()).slice(0, 10).map(normProd2),
  topPicks: async () => (await getLocalProducts()).slice(0, 6).map(normProd2),
  subscribe: email => request(E.newsletter, { method: 'POST', auth: false, body: { email } }),
};
