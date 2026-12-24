import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { products as productApi } from '../../api/services';

export function useCatalog(category = '') {
  const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    productApi.list(category ? { category, limit: 500 } : { limit: 500 })
      .then(result => { if (active) setProducts(result.items.map(item => item._raw || item)); })
      .catch(() => { if (active) setError('We could not load the collection. Please check your internet connection and try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category]);
  return { products, loading, error };
}
export function LoadingState({ error }) { return <div className="state-panel">{error || 'Curating the collection for you…'}</div>; }


export function BrandEditSection({title,subtitle,brands,products,department,id}){
  const [activeBrand,setActiveBrand]=useState(brands[0]||'');
  const selected=products.filter(p=>p.brand===activeBrand&&p.parentCategory===department&&p.isBrandEdit);
  return <section className="section brand-edit-section" id={id}>
    <div className="section-heading"><div><span className="eyebrow">THE SLICKO BRAND DIRECTORY</span><h2>{title}</h2><p>{subtitle}</p></div><Link className="text-link" to={`/shop?category=${encodeURIComponent(department)}`}>SHOP ALL <ArrowRight size={15}/></Link></div>
    <div className="brand-tabs" role="tablist" aria-label={`${typeof title==='string'?title:department} brands`}>{brands.map(name=><button key={name} role="tab" aria-selected={activeBrand===name} className={activeBrand===name?'active':''} onClick={()=>setActiveBrand(name)}>{name}</button>)}</div>
    <div className="brand-products-heading"><div><b>{activeBrand}</b><span> · 5 curated pieces</span></div><span>APPAREL · SIZE OPTIONS AVAILABLE</span></div>
    <div className="product-grid">{selected.map(p=><ProductCard key={p.id} product={p}/>)}</div>
  </section>;
}

export const TILE_IMAGES = {"1": "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=480&q=60", "2": "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=480&q=60", "3": "https://unsplash.com/photos/yf-J_iKlFpY/download?force=true", "4": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=480&q=60", "5": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=480&q=60", "6": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=480&q=60", "7": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=480&q=60", "8": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=480&q=60", "9": "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=480&q=60", "10": "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=480&q=60", "11": "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=480&q=60", "12": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=480&q=60", "13": "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=480&q=60", "14": "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=480&q=60", "15": "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=480&q=60", "16": "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=480&q=60", "17": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=480&q=60", "18": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=480&q=60", "19": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=480&q=60"};
export const TILE = {"Men's Clothing":1,"Women's Clothing":2,"Kids' Clothing":3,'Watches':4,'Footwear & Shoes':5,'Bags & Luggage':6,'Beauty':7,'Home And Living':8,'WinterWear':9,'New Arrivals':10,'Luxe':11};

