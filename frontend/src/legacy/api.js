// SLICKO PRODUCT API LAYER
// Products come from two free public APIs, so every product has its own real photo (no repeated images):
//   • DummyJSON     https://dummyjson.com/products?limit=0
//   • FakeStore API https://fakestoreapi.com/products
// Each API item is mapped into one SLICKO department and sub-category, so "Men's Clothing"
// only returns men's items and "Women's Clothing" only women's. To use your own backend later,
// replace loadCatalog() with a fetch() to your server and keep the same product shape.

const USD_TO_INR = 85;
const fallbackPhoto = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"><rect width="100%" height="100%" fill="#efe3c8"/><text x="50%" y="50%" fill="#8b5d23" font-family="Georgia,serif" font-size="46" text-anchor="middle">SLICKO</text></svg>');
const SZ = { men: ['S', 'M', 'L', 'XL', 'XXL'], women: ['XS', 'S', 'M', 'L', 'XL'], shoes: ['6', '7', '8', '9', '10'], none: [] };

// DummyJSON category → [department, sub-category, extra collections, sizes]
const DUMMY_RULES = {
  'mens-shirts': ["Men's Clothing", 'Shirts', [], SZ.men],
  'mens-shoes': ['Footwear & Shoes', "Men's Shoes", [], SZ.shoes],
  'womens-shoes': ['Footwear & Shoes', "Women's Shoes", [], SZ.shoes],
  'mens-watches': ['Watches', "Men's Watches", ['Luxe'], SZ.none],
  'womens-watches': ['Watches', "Women's Watches", ['Luxe'], SZ.none],
  'womens-dresses': ["Women's Clothing", 'Dresses', [], SZ.women],
  'tops': ["Women's Clothing", 'Tops', [], SZ.women],
  'womens-bags': ['Bags & Luggage', 'Handbags', [], SZ.none],
  'womens-jewellery': ['Luxe', 'Jewellery', [], SZ.none],
  'sunglasses': ['Luxe', 'Sunglasses', [], SZ.none],
  'beauty': ['Beauty', 'Makeup', [], SZ.none],
  'skin-care': ['Beauty', 'Skin Care', [], SZ.none],
  'fragrances': ['Beauty', 'Fragrances', [], SZ.none],
  'furniture': ['Home And Living', 'Furniture', [], SZ.none],
  'home-decoration': ['Home And Living', 'Home Decor', [], SZ.none],
  'kitchen-accessories': ['Home And Living', 'Kitchen', [], SZ.none],
};
const makeupType = title => /lipstick/i.test(title) ? 'Lipstick' : /eyeshadow/i.test(title) ? 'Eyeshadow' : /nail/i.test(title) ? 'Nail Polish' : /mascara|eyeliner/i.test(title) ? 'Eye Makeup' : 'Makeup';

const mapDummy = p => {
  const rule = DUMMY_RULES[p.category]; if (!rule) return null;
  let [parent, sub, extra, sizes] = rule; if (p.category === 'beauty') sub = makeupType(p.title);
  const images = [...new Set([p.thumbnail, ...(p.images || [])].filter(Boolean))];
  return { id: `d${p.id}`, title: p.title, description: p.description, price: Math.round(p.price * USD_TO_INR), rating: Number((p.rating || 4.5).toFixed(1)), stock: p.stock ?? 20, brand: p.brand || 'SLICKO SELECT', discountPercentage: p.discountPercentage || 10, category: sub, subcategory: sub, parentCategory: parent, collections: extra, sizes, thumbnail: p.thumbnail || images[0], images };
};
const mapFake = p => {
  const t = p.title; let parent, sub, extra = [], sizes = SZ.none;
  if (p.category === "men's clothing") {
    if (/backpack/i.test(t)) { parent = 'Bags & Luggage'; sub = 'Backpacks'; }
    else { parent = "Men's Clothing"; sizes = SZ.men; if (/jacket/i.test(t)) { sub = 'Jackets'; extra = ['WinterWear']; } else if (/t-shirt/i.test(t)) sub = 'T-Shirts'; else sub = 'Shirts'; }
  } else if (p.category === "women's clothing") {
    parent = "Women's Clothing"; sizes = SZ.women;
    if (/jacket|raincoat|windbreaker/i.test(t)) { sub = 'Jackets'; extra = ['WinterWear']; } else sub = 'Tops';
  } else if (p.category === 'jewelery') { parent = 'Luxe'; sub = 'Jewellery'; }
  else return null;
  return { id: `f${p.id}`, title: t, description: p.description, price: Math.round(p.price * USD_TO_INR), rating: Number((p.rating?.rate || 4.5).toFixed(1)), stock: p.rating?.count ?? 25, brand: 'SLICKO SELECT', discountPercentage: 10 + (p.id % 15), category: sub, subcategory: sub, parentCategory: parent, collections: extra, sizes, thumbnail: p.image, images: [p.image] };
};


// Curated brand edits: five products per brand, with images and selectable apparel sizes.
const BRAND_IMAGE_SETS = {
  men: ['photo-1618354691373-d851c5c3a990','photo-1617137968427-85924c800a22','photo-1598033129183-c4f50c736f10','photo-1627225924765-552d49cf47ad','photo-1591047139829-d91aecb6caea'],
  women: ['photo-1483985988355-763728e1935b','photo-1539109136881-3be0616acf4b','photo-1485968579580-b6d095142e6e','photo-1490481651871-ab68de25d43d','photo-1515886657613-9f3515b0c78f']
};
const MEN_BRANDS = [
  { name:'ZARA', local:false }, { name:'Calvin Klein', local:false }, { name:'Peter England', local:false }, { name:'H&M', local:false }, { name:"Levi's", local:false },
  { name:'Raymond', local:true }, { name:'Allen Solly', local:true }, { name:'Louis Philippe', local:true }, { name:'Manyavar', local:true }, { name:'Fabindia', local:true }
];
const WOMEN_BRANDS = [
  { name:'ZARA', local:false }, { name:'Calvin Klein', local:false }, { name:'MANGO', local:false }, { name:'H&M', local:false }, { name:'ONLY', local:false },
  { name:'Biba', local:true }, { name:'W', local:true }, { name:'Fabindia', local:true }, { name:'Aurelia', local:true }, { name:'Libas', local:true }
];
const brandProducts=[];
[...MEN_BRANDS.map(b=>({...b,department:"Men's Clothing",kind:'men'})),...WOMEN_BRANDS.map(b=>({...b,department:"Women's Clothing",kind:'women'}))].forEach((brand,brandIndex)=>{
  for(let i=0;i<5;i++){
    const image=`https://images.unsplash.com/${BRAND_IMAGE_SETS[brand.kind][(brandIndex+i)%5]}?auto=format&fit=crop&w=900&q=78`;
    const type=brand.kind==='men'?['Essential Shirt','Everyday T-Shirt','Premium Jacket','Classic Casualwear','Signature Look'][i]:['Statement Dress','Everyday Top','Modern Co-ord Set','Classic Outfit','Signature Look'][i];
    const sub=brand.kind==='men'?['Shirts','T-Shirts','Jackets','Casualwear','Essentials'][i]:['Dresses','Tops','Co-ord Sets','Ethnic Wear','Essentials'][i];
    brandProducts.push({id:`brand-${brand.kind}-${brandIndex}-${i}`,title:`${brand.name} ${type}`,description:`A curated ${brand.name} ${brand.kind==='men'?'menswear':'womenswear'} selection. Explore considered details, versatile styling and an elevated everyday fit.`,price:(brand.kind==='men'?1499:1699)+(brandIndex*175)+(i*225),rating:Number((4.3+((brandIndex+i)%7)/10).toFixed(1)),stock:18+i,brand:brand.name,discountPercentage:10+((brandIndex+i)%20),category:sub,subcategory:sub,parentCategory:brand.department,collections:['New Arrivals'],sizes:brand.kind==='men'?['S','M','L','XL','XXL']:['XS','S','M','L','XL'],thumbnail:image,images:[image],isBrandEdit:true,isLocalBrand:brand.local});
  }
});
export const BRAND_EDIT_GROUPS={menInternational:MEN_BRANDS.filter(b=>!b.local).map(b=>b.name),menLocal:MEN_BRANDS.filter(b=>b.local).map(b=>b.name),womenInternational:WOMEN_BRANDS.filter(b=>!b.local).map(b=>b.name),womenLocal:WOMEN_BRANDS.filter(b=>b.local).map(b=>b.name)};

let catalogPromise = null;
async function loadCatalog() {
  const [dummy, fake] = await Promise.allSettled([
    fetch('https://dummyjson.com/products?limit=100', { signal: AbortSignal.timeout(5000) }).then(r => { if (!r.ok) throw new Error('DummyJSON failed'); return r.json(); }),
    fetch('https://fakestoreapi.com/products', { signal: AbortSignal.timeout(5000) }).then(r => { if (!r.ok) throw new Error('FakeStore failed'); return r.json(); }),
  ]);
  const raw = [
    ...brandProducts,
    ...(dummy.status === 'fulfilled' ? (dummy.value.products || []).map(mapDummy) : []),
    ...(fake.status === 'fulfilled' ? (fake.value || []).map(mapFake) : []),
  ].filter(Boolean);
  // Never show the same picture twice.
  const seen = new Set(); const items = [];
  for (const p of raw) { if (!p.thumbnail || (seen.has(p.thumbnail) && !p.isBrandEdit)) continue; seen.add(p.thumbnail); items.push(p); }
  if (!items.length) throw new Error('No products could be loaded');
  // Mix departments so the home page and "all products" show variety.
  const groups = {}; items.forEach(p => (groups[p.parentCategory] ||= []).push(p));
  const lists = Object.values(groups); const mixed = [];
  for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => { if (i < l.length) mixed.push(l[i]); });
  return mixed;
}
const catalog = () => { if (!catalogPromise) catalogPromise = loadCatalog().catch(e => { catalogPromise = null; throw e; }); return catalogPromise; };
const copy = p => ({ ...p, images: [...p.images], sizes: [...p.sizes], collections: [...(p.collections || [])] });

export const getProducts = async () => (await catalog()).map(copy);
export const getProductById = async id => {
  const p = (await catalog()).find(item => String(item.id) === String(id));
  if (!p) throw new Error('Product not found');
  return copy(p);
};
export const searchProducts = async query => {
  const q = query.trim().toLowerCase();
  return (await catalog()).filter(p => !q || `${p.title} ${p.description} ${p.category} ${p.parentCategory}`.toLowerCase().includes(q)).map(copy);
};
export const getApiCategories = async () => [...new Set((await catalog()).map(p => p.category))];
export const createDemoOrder = order => ({ id: `SLK${Date.now().toString().slice(-8)}`, trackingId: `TRK${Math.random().toString(36).slice(2, 10).toUpperCase()}`, createdAt: new Date().toISOString(), expectedDelivery: new Date(Date.now() + 4 * 86400000).toISOString(), status: 'Order placed', ...order });
export { authenticate, requestPasswordReset, resetPassword } from './api.auth';

// Image error fallback used by product cards and galleries.
export const getFallbackImage = () => fallbackPhoto;
