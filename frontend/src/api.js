import { API_BASE } from './config';
import { toUiProduct } from './api/services';
// SLICKO PRODUCT API LAYER
// Products come from two free public APIs, so every product has its own real photo (no repeated images):
//   • DummyJSON     https://dummyjson.com/products?limit=0
//   • FakeStore API https://fakestoreapi.com/products
// Each API item is mapped into one SLICKO department and sub-category, so "Men's Clothing"
// only returns men's items and "Women's Clothing" only women's. To use your own backend later,
// replace loadCatalog() with a fetch() to your server and keep the same product shape.


const USD_TO_INR = 85;
const fallbackPhoto = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="100%" height="100%" fill="#F7F5F0"/><text x="50%" y="50%" fill="#1B1B1B" font-family="Georgia,serif" font-size="40" letter-spacing="6" text-anchor="middle">SLICKO</text></svg>');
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
  men: [
    'photo-1618354691373-d851c5c3a990',
    'photo-1617137968427-85924c800a22',
    'photo-1598033129183-c4f50c736f10',
    'photo-1627225924765-552d49cf47ad',
    'photo-1521572163474-6864f9cf17ab',
    'photo-1503342217505-b0a15ec3261c',
    'photo-1512436991641-6745cdb1723f',
    'photo-1551488831-00ddcb6c6bd3',
    'photo-1516257984-b1b4d707412e',
    'photo-1529139574466-a303027c1d8b',
    'photo-1516826957135-700dedea698c',
    'photo-1551028719-00167b16eac5',
    'photo-1543076447-215ad9ba6923',
    'photo-1523398002811-999ca8dec234',
    'photo-1523381210434-271e8be1f52b',
    'photo-1503341504253-dff4815485f1',
    'photo-1525507119028-ed4c629a60a3',
    'photo-1490114538077-0a7f8cb49891',
    'photo-1515886657613-9f3515b0c78f',
    'photo-1488161628813-04466f872be2',
    'photo-1596755094514-f87e34085b2c',
    'photo-1603252109303-2751441dd157',
    'photo-1618354691792-d1d42acfd860',
    'photo-1598554747436-c9293d6a588f',
    'photo-1600096194534-95cf5ece04cf'
  ],
  women: [
    'photo-1483985988355-763728e1935b',
    'photo-1539109136881-3be0616acf4b',
    'photo-1485968579580-b6d095142e6e',
    'photo-1490481651871-ab68de25d43d',
    'photo-1515886657613-9f3515b0c78f',
    'photo-1525507119028-ed4c629a60a3',
    'photo-1524504388940-b1c1722653e1',
    'photo-1509631179647-0177331693ae',
    'photo-1551028719-00167b16eac5',
    'photo-1515372039744-b8f02a3ae446',
    'photo-1524250502761-1ac6f2e30d43',
    'photo-1534528741775-53994a69daeb',
    'photo-1496747611176-843222e1e57c',
    'photo-1529139574466-a303027c1d8b',
    'photo-1503342217505-b0a15ec3261c',
    'photo-1485230895905-ec40ba36b9bc',
    'photo-1595777457583-95e059d581b8',
    'photo-1591369822096-ffd140ec948f',
    'photo-1566206091558-7f218b696731',
    'photo-1551232864-3f0890e580d9',
    'photo-1585487000160-6ebcfceb0d03',
    'photo-1594633312681-425c7b97ccd1','photo-1596755094514-f87e34085b2c','photo-1603252109303-2751441dd157','photo-1618354691792-d1d42acfd860'
  ]
};
const MEN_BRANDS = [
  { name:'ZARA', local:false }, { name:'Calvin Klein', local:false }, { name:'Peter England', local:false }, { name:'H&M', local:false }, { name:"Levi's", local:false },
  { name:'Campus Sutra', local:true }, { name:'The Souled Store', local:true }, { name:'Highlander', local:true }, { name:'Killer', local:true }, { name:'DENIMHOLIC', local:true }
];
const WOMEN_BRANDS = [
  { name:'ZARA', local:false }, { name:'Calvin Klein', local:false }, { name:'MANGO', local:false }, { name:'H&M', local:false }, { name:'ONLY', local:false },
  { name:'Miss Chase', local:true }, { name:'DressBerry', local:true }, { name:'SASSAFRAS', local:true }, { name:'Tokyo Talkies', local:true }, { name:'Ketch', local:true }
];
const brandProducts=[];
[...MEN_BRANDS.map(b=>({...b,department:"Men's Clothing",kind:'men'})),...WOMEN_BRANDS.map(b=>({...b,department:"Women's Clothing",kind:'women'}))].forEach((brand,brandIndex)=>{
  for(let i=0;i<5;i++){
    const photoIndex=(brandIndex % 5) * 5 + i;
    const imageIndex=brand.local ? 24-photoIndex : photoIndex;
    const image=`https://images.unsplash.com/${BRAND_IMAGE_SETS[brand.kind][imageIndex]}?auto=format&fit=crop&w=560&q=70`;
    const type=brand.kind==='men'?['Essential Shirt','Everyday T-Shirt','Premium Jacket','Classic Casualwear','Signature Look'][i]:['Statement Dress','Everyday Top','Modern Co-ord Set','Classic Outfit','Signature Look'][i];
    const sub=brand.kind==='men'?['Shirts','T-Shirts','Jackets','Casualwear','Essentials'][i]:['Dresses','Tops','Co-ord Sets','Ethnic Wear','Essentials'][i];
    brandProducts.push({id:`brand-${brand.kind}-${brandIndex}-${i}`,title:`${brand.name} ${type}`,description:`A curated ${brand.name} ${brand.kind==='men'?'menswear':'womenswear'} selection. Explore considered details, versatile styling and an elevated everyday fit.`,price:(brand.kind==='men'?1499:1699)+(brandIndex*175)+(i*225),rating:Number((4.3+((brandIndex+i)%7)/10).toFixed(1)),stock:18+i,brand:brand.name,discountPercentage:10+((brandIndex+i)%20),category:sub,subcategory:sub,parentCategory:brand.department,collections:['New Arrivals'],sizes:brand.kind==='men'?['S','M','L','XL','XXL']:['XS','S','M','L','XL'],thumbnail:image,images:[image],isBrandEdit:true,isLocalBrand:brand.local});
  }
});
export const BRAND_EDIT_GROUPS={menInternational:MEN_BRANDS.filter(b=>!b.local).map(b=>b.name),menLocal:MEN_BRANDS.filter(b=>b.local).map(b=>b.name),womenInternational:WOMEN_BRANDS.filter(b=>!b.local).map(b=>b.name),womenLocal:WOMEN_BRANDS.filter(b=>b.local).map(b=>b.name)};


// Kids collection: remote Unsplash image endpoints (no downloaded/local kids photos).
// The product records are tagged for the 5–10 year age range; sizes are shown as 5Y–10Y.
const kidsPhotoUrls = [
  'https://unsplash.com/photos/2pwoMO2DdJw/download?force=true',
  'https://unsplash.com/photos/GCDjllzoKLo/download?force=true',
  'https://unsplash.com/photos/yf-J_iKlFpY/download?force=true',
  'https://unsplash.com/photos/-4fmUtn5x8A/download?force=true',
  'https://unsplash.com/photos/S_C_3a0iApE/download?force=true',
  'https://unsplash.com/photos/oD3X-e4L2ac/download?force=true',
  'https://unsplash.com/photos/GJ9ed5kqWqs/download?force=true',
  'https://unsplash.com/photos/2aWxy11u-4w/download?force=true',
  'https://unsplash.com/photos/TTRpTEY2Q6o/download?force=true',
  'https://unsplash.com/photos/bj0u6C7HUtk/download?force=true',
];
const KIDS_PRODUCTS = [
  ['Boys Classic Occasion Shirt Set', 1099, 'Shirts'],
  ['Girls Red Party Dress', 1299, 'Party Dresses'],
  ['Girls Sunshine Cotton Frock', 899, 'Dresses'],
  ['Girls Yellow Summer Dress', 849, 'Dresses'],
  ['Girls Floral Everyday Dress', 999, 'Dresses'],
  ['Girls Garden Party Dress', 1399, 'Party Dresses'],
  ['Girls Starry Celebration Dress', 1499, 'Party Dresses'],
  ['Girls White Occasion Gown', 1599, 'Party Dresses'],
  ['Kids Printed Casual Outfit', 799, 'Casual Wear'],
  ['Girls Cream Playtime Dress', 899, 'Dresses'],
].map(([title, price, subcategory], i) => {
  const image = kidsPhotoUrls[i];
  return {
    id: `kids-online-${i + 1}`, title,
    description: 'Kidswear for ages 5–10 years, selected for comfortable everyday wear, family outings and special occasions.',
    price, originalPrice: Math.round(price * 1.25), rating: 4.6 + (i % 4) / 10, stock: 20 + i,
    brand: 'SLICKO LITTLE', discountPercentage: 20, category: subcategory, subcategory,
    parentCategory: "Kids' Clothing", collections: ['New Arrivals'],
    sizes: ['5Y', '6Y', '7Y', '8Y', '9Y', '10Y'], thumbnail: image, images: [image], ageRange: '5–10 years',
  };
});

// Local category seeds keep the main shopping departments populated when demo APIs are unavailable.
const makeSeedProducts = (department, brand, entries, sizes = []) => entries.map(([title, price, photo, subcategory], i) => {
  const image = `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=720&q=85`;
  return { id: `${department.toLowerCase().replace(/[^a-z]+/g, '-')}-curated-${i + 1}`, title,
    description: `A curated ${department.toLowerCase()} selection from SLICKO, chosen for everyday styling and lasting comfort.`,
    price, originalPrice: Math.round(price * 1.2), rating: 4.5 + (i % 5) / 10, stock: 15 + i,
    brand, discountPercentage: 15, category: subcategory, subcategory, parentCategory: department,
    collections: ['New Arrivals'], sizes, thumbnail: image, images: [image] };
});
const CATEGORY_SEEDS = [
  ...makeSeedProducts('Footwear & Shoes', 'SLICKO STEP', [
    ['Everyday White Sneakers', 1499, 'photo-1542291026-7eec264c27ff', 'Sneakers'],
    ['Classic Court Sneakers', 1699, 'photo-1542291026-7eec264c27ff', 'Sneakers'],
    ['Street Runner Shoes', 1899, 'photo-1539185441755-769473a23570', 'Sports Shoes'],
    ['Minimal Leather Loafers', 2199, 'photo-1543163521-1bf539c55dd2', 'Loafers'],
    ['Weekend Casual Shoes', 1599, 'photo-1542291026-7eec264c27ff', 'Casual Shoes'],
    ['Everyday Comfort Slides', 799, 'photo-1543163521-1bf539c55dd2', 'Sandals'],
    ['Classic Black Heels', 1799, 'photo-1543163521-1bf539c55dd2', 'Heels'],
    ['Lightweight Walking Shoes', 1399, 'photo-1539185441755-769473a23570', 'Sports Shoes'],
    ['Kids Play Sneakers', 999, 'photo-1542291026-7eec264c27ff', 'Kids Shoes'],
    ['Premium Casual Trainers', 1999, 'photo-1539185441755-769473a23570', 'Sneakers'],
  ], ['6', '7', '8', '9', '10']),
  ...makeSeedProducts('Bags & Luggage', 'SLICKO CARRY', [
    ['Structured Everyday Tote', 1899, 'photo-1548036328-c9fa89d128fa', 'Tote Bags'],
    ['Classic Shoulder Bag', 1699, 'photo-1590874103328-eac38a683ce7', 'Shoulder Bags'],
    ['Mini Crossbody Bag', 1299, 'photo-1566150905458-1bf1fc113f0d', 'Crossbody Bags'],
    ['Weekend Travel Duffel', 2499, 'photo-1553062407-98eeb64c6a62', 'Travel Bags'],
    ['Compact Everyday Backpack', 1599, 'photo-1622560480654-d96214fdc887', 'Backpacks'],
    ['Elegant Evening Clutch', 1199, 'photo-1565026057447-bc90a3dceb87', 'Clutches'],
    ['Quilted Chain Bag', 2199, 'photo-1584917865442-de89df76afd3', 'Shoulder Bags'],
    ['Office Laptop Tote', 1999, 'photo-1581605405669-f39b37f4f2b8', 'Laptop Bags'],
    ['Compact Sling Bag', 999, 'photo-1547949003-9792a18a2601', 'Sling Bags'],
    ['Classic Weekender Bag', 2799, 'photo-1591561954557-26941169b49e', 'Travel Bags'],
  ]),
  ...makeSeedProducts('Beauty', 'SLICKO BEAUTY', [
    ['Hydrating Daily Face Cream', 599, 'photo-1608248543803-ba4f8c70ae0b', 'Skin Care'],
    ['Radiance Serum', 799, 'photo-1601049541289-9b1b7bbbfe19', 'Skin Care'],
    ['Everyday Makeup Palette', 899, 'photo-1596462502278-27bfdc403348', 'Makeup'],
    ['Soft Matte Lip Colour', 399, 'photo-1586495777744-4413f21062fa', 'Makeup'],
    ['Botanical Body Lotion', 499, 'photo-1608248543803-ba4f8c70ae0b', 'Body Care'],
  ]),
  ...makeSeedProducts('Luxe', 'SLICKO LUXE', [
    ['Sculpted Gold Earrings', 1299, 'photo-1535632066927-ab7c9ab60908', 'Jewellery'],
    ['Classic Pendant Necklace', 1599, 'photo-1617038220319-276d3cfab638', 'Jewellery'],
    ['Minimalist Sunglasses', 999, 'photo-1511499767150-a48a237f0083', 'Sunglasses'],
    ['Signature Bracelet', 1199, 'photo-1611591437281-460bfbe1220a', 'Jewellery'],
    ['Everyday Fashion Shades', 1099, 'photo-1511499767150-a48a237f0083', 'Sunglasses'],
  ]),
  ...makeSeedProducts('Watches', 'SLICKO TIME', [
    ['Classic Silver Dial Watch', 2499, 'photo-1524592094714-0f0654e20314', 'Watches'],
    ['Minimal Black Strap Watch', 2199, 'photo-1523275335684-37898b6baf30', 'Watches'],
    ['Rose Gold Dress Watch', 2799, 'photo-1524592094714-0f0654e20314', 'Watches'],
    ['Everyday Chronograph Watch', 3299, 'photo-1523275335684-37898b6baf30', 'Watches'],
    ['Classic Leather Strap Watch', 2399, 'photo-1524592094714-0f0654e20314', 'Watches'],
  ]),
  ...makeSeedProducts('Home And Living', 'SLICKO HOME', [
    ['Soft Neutral Cushion Cover', 499, 'photo-1600210492486-724fe5c67fb0', 'Home Decor'],
    ['Ceramic Table Vase', 699, 'photo-1578500494198-246f612d3b3d', 'Home Decor'],
    ['Cozy Textured Throw', 1299, 'photo-1600369671236-e74521d4b6ad', 'Essentials'],
    ['Minimal Table Accent', 899, 'photo-1600607687939-ce8a6c25118c', 'Home Decor'],
    ['Everyday Kitchen Organizer', 599, 'photo-1556911220-bff31c812dba', 'Kitchen'],
  ]),
];

let catalogPromise = null;
async function fetchData(path) {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
  if (!res.ok) throw new Error(`Could not load products (${res.status})`);
  return (await res.json()).data;
}
const department = name => /^wom[ae]n/i.test(name) ? "women's clothing" : /^men/i.test(name) ? "men's clothing" : name;
async function loadCatalog() {
  const catData = await fetchData('/categories');
  const cats = Array.isArray(catData) ? catData : catData?.categories || [];
  const byId = new Map(cats.map(c => [String(c._id), c]));
  const rows = [];
  for (let page = 1, more = true; more; page += 1) {
    const data = await fetchData(`/products?limit=48&page=${page}`);
    rows.push(...(data.products || data.items || []));
    more = !!data.pagination?.hasNextPage;
  }
  return rows.map(p => {
    const cat = byId.get(String(p.category?._id || p.category));
    const parent = byId.get(String(cat?.parent?._id || cat?.parent));
    const name = cat?.name || p.category?.name || '';
    const ui = toUiProduct({ ...p, category: name });
    return { ...ui, category: name, subcategory: name, parentCategory: department(parent?.name || name) };
  });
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

// Image error fallback used by product cards and galleries.
export const getFallbackImage = () => fallbackPhoto;
