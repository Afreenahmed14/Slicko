require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const Product = require('../modules/customers/products/product.model');
const cloudinary = require('../config/cloudinary');

async function searchImage(query) {
  if (!process.env.PIXABAY_API_KEY) throw new Error('PIXABAY_API_KEY is missing from backend/.env');
  const url = `https://pixabay.com/api/?key=${encodeURIComponent(process.env.PIXABAY_API_KEY)}&q=${encodeURIComponent(query)}&image_type=photo&orientation=vertical&safesearch=true&per_page=8`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Pixabay image search failed: ${response.status}`);
  const data = await response.json();
  return data.hits || [];
}
async function main() {
  await connectDatabase();
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) throw new Error('Cloudinary credentials are missing.');
  const products = await Product.find({ isActive: true, $or: [{ images: { $exists: false } }, { images: { $size: 0 } }] }).populate('category', 'name');
  let updated = 0, skipped = 0;
  for (const product of products) {
    const query = [product.name, product.category?.name, 'fashion product'].filter(Boolean).join(' ');
    try {
      const hits = await searchImage(query);
      const hit = hits.find(x => x.largeImageURL || x.webformatURL);
      if (!hit) { skipped++; console.warn(`No Pixabay image: ${product.name}`); continue; }
      const uploaded = await cloudinary.uploader.upload(hit.largeImageURL || hit.webformatURL, { folder: 'slicko/products', resource_type: 'image', transformation: [{ width: 1200, height: 1600, crop: 'limit' }, { quality: 'auto' }, { fetch_format: 'auto' }] });
      product.images = [{ url: uploaded.secure_url, publicId: uploaded.public_id, alt: product.name, isPrimary: true }];
      await product.save(); updated++;
      console.log(`Image added ${updated}/${products.length}: ${product.name}`);
      await new Promise(resolve => setTimeout(resolve, 450));
    } catch (error) { skipped++; console.error(`Skipped ${product.name}: ${error.message}`); }
  }
  console.log(JSON.stringify({ scanned: products.length, updated, skipped }, null, 2));
  await mongoose.disconnect();
}
main().catch(async error => { console.error(error); await mongoose.disconnect().catch(() => {}); process.exit(1); });
