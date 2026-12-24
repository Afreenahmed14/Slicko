// Shared helpers: money, coupons, order progress, sub-categories, sellers, image resizing.
export const money = n => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

// Sub-categories come from the loaded products, so only real, non-empty ones are shown.
export const inCategory = (p, category) => {
  if (!category || category === 'New Arrivals') return true;
  // Department pages are strict: never leak products from another department via collection tags.
  if (category === "Men's Clothing" || category === "Women's Clothing") return p.parentCategory === category;
  return p.parentCategory === category || (p.collections || []).includes(category);
};
export const subcategoriesOf = (products, category) => { const subs = [...new Set(products.filter(p => p.parentCategory === category || (p.collections || []).includes(category)).map(p => p.subcategory))]; return subs.length > 1 ? subs : []; };

// The backend has no coupon endpoint, so no code can discount anything.
export const COUPONS = [];
let serverDeliveryFee = 0;
export const setServerDeliveryFee = fee => { serverDeliveryFee = Number(fee) || 0; };

export function computeTotals(cart, code = '') {
  const subtotal = cart.reduce((s, p) => s + p.price * p.quantity, 0);
  const c = COUPONS.find(x => x.code === code.trim().toUpperCase());
  const valid = !!c && subtotal >= c.min && subtotal > 0;
  let discount = 0;
  if (valid && c.code === 'SLICKO10') discount = subtotal * 0.1;
  if (valid && c.code === 'WELCOME200') discount = 200;
  const shipping = subtotal === 0 ? 0 : serverDeliveryFee;
  const message = !code.trim() ? '' : !c ? 'This code is not valid.' : !valid ? `Add items worth ${money(c.min)} to use this code.` : `${c.code} applied.`;
  return { subtotal, discount, shipping, total: Math.round(subtotal + shipping - discount), valid, message };
}

// Demo delivery: one stage per minute so every state can be tried quickly.
export const STAGES = ['Accepted by the store', 'Package has been received', 'Arrived at destination area', 'Delivered'];
import { stageFromStatus } from './api/services';
export function orderStage(order) {
  if (order.cancelled) return -1;
  if (order.backend) return stageFromStatus(order.backendStatus); // real status from the backend
  const mins = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
  return Math.min(STAGES.length - 1, Math.floor(mins));
}
export function orderLabel(order) {
  if (order.cancelled) return 'Cancelled';
  if (order.returnRequested) return 'Return requested';
  const s = orderStage(order);
  return s >= 3 ? 'Delivered' : STAGES[s];
}

export const SELLERS = [
  { id: 'menswear', name: 'SLICKO Menswear', category: "Men's Clothing", rating: 4.8, followers: '12.4k', tagline: 'Sharp essentials for every day.' },
  { id: 'ethnic', name: 'House of Ethnic', category: "Women's Clothing", rating: 4.7, followers: '18.9k', tagline: 'Sarees, lehengas and festive edits.' },
  { id: 'timekeepers', name: 'Time Keepers', category: 'Watches', rating: 4.5, followers: '4.3k', tagline: 'Watches with a point of view.' },
  { id: 'stepstudio', name: 'Step Studio', category: 'Footwear & Shoes', rating: 4.6, followers: '9.7k', tagline: 'Comfort from the first step.' },
  { id: 'carryco', name: 'Carry Co.', category: 'Bags & Luggage', rating: 4.4, followers: '3.8k', tagline: 'Bags made to go places.' },
  { id: 'glowlab', name: 'Glow Lab', category: 'Beauty', rating: 4.7, followers: '15.2k', tagline: 'Makeup and care essentials.' },
  { id: 'casa', name: 'Casa Living', category: 'Home And Living', rating: 4.5, followers: '2.9k', tagline: 'Pieces that make a home.' },
];

export const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Lakshadweep','Puducherry','Ladakh'];

export const addressLine = a => [a.house, a.area, a.landmark && `Near ${a.landmark}`, a.city, a.state].filter(Boolean).join(', ') + ` - ${a.pincode}`;

// Resize an uploaded photo to a small square avatar so it fits in browser storage.
export function fileToAvatar(file, size = 256) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('Please choose an image file.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read this image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not open this image.'));
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = size;
        const side = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
