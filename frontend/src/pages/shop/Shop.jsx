import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { inCategory, subcategoriesOf } from '../../utils';
import { useCatalog, LoadingState } from '../shared/CatalogShared';
import { gsap, initInnerPageMotion, animateStaggerSection } from '../../utils/gsapAnimations';
import './Shop.css';

const EXPLORE_CHIPS = [
  { label: 'All', value: '' },
  { label: 'Men', value: "Men's Clothing" },
  { label: 'Women', value: "Women's Clothing" },
  { label: 'Kids', value: "Kids' Clothing" },
  { label: 'Footwear', value: 'Footwear & Shoes' },
  { label: 'Bags', value: 'Bags & Luggage' },
  { label: 'Accessories', value: 'Luxe' },
  { label: 'Beauty', value: 'Beauty' },
];

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function Shop() {
  const [params] = useSearchParams();
  const [category, setCategory] = useState(params.get('category') || '');
  const { products, loading, error } = useCatalog(category);
  const [search, setSearch] = useState(params.get('search') || '');
  const [subcategory, setSubcategory] = useState(params.get('subcategory') || '');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [brandQuery, setBrandQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [categoryExpanded, setCategoryExpanded] = useState(false);
  const [brandExpanded, setBrandExpanded] = useState(false);
  const [sort, setSort] = useState(params.get('sort') || 'featured');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const pageRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    setSearch(params.get('search') || '');
    setCategory(params.get('category') || '');
    setSubcategory(params.get('subcategory') || '');
    if (params.get('sort')) setSort(params.get('sort'));
  }, [params]);

  const categoryCounts = useMemo(() => {
    const map = new Map();
    products.forEach(p => {
      const key = p.parentCategory;
      if (!key) return;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const brandCounts = useMemo(() => {
    const map = new Map();
    products.forEach(p => {
      const b = (p.brand || '').trim();
      if (!b) return;
      map.set(b, (map.get(b) || 0) + 1);
    });
    const q = brandQuery.trim().toLowerCase();
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .filter(item => !q || item.name.toLowerCase().includes(q))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
  }, [products, brandQuery]);

  // Only Men and Women expose department-specific subcategory options.
  // Kids, Footwear, Bags, Accessories and Beauty open directly to their product grids.
  const availableSubcategories = useMemo(
    () => ["Men's Clothing", "Women's Clothing"].includes(category)
      ? subcategoriesOf(products, category)
      : [],
    [products, category]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter(p => {
        const text = `${p.title} ${p.description} ${p.brand} ${p.category} ${p.parentCategory} ${p.subcategory}`.toLowerCase();
        const catOk = inCategory(p, category);
        const subOk = !subcategory || p.subcategory === subcategory || p.category === subcategory;
        const brandOk = selectedBrands.length === 0 || selectedBrands.includes(p.brand);
        const sizeOk =
          !selectedSize ||
          !p.sizes?.length ||
          p.sizes.some(s => String(s).toUpperCase() === selectedSize);
        const searchOk = !q || text.includes(q);
        const priceOk = Number(p.price || 0) <= maxPrice;
        return catOk && subOk && brandOk && sizeOk && searchOk && priceOk;
      })
      .sort((a, b) => {
        if (sort === 'price-low') return a.price - b.price;
        if (sort === 'price-high') return b.price - a.price;
        if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sort === 'discount') return (b.discountPercentage || 0) - (a.discountPercentage || 0);
        return 0;
      });
  }, [products, search, category, subcategory, selectedBrands, selectedSize, sort, maxPrice]);

  const clearAll = () => {
    setCategory('');
    setSubcategory('');
    setSelectedBrands([]);
    setSelectedSize('');
    setSearch('');
    setMaxPrice(100000);
  };

  const toggleBrand = brand => {
    setSelectedBrands(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (loading || !gridRef.current || !filtered.length) return undefined;
    const ctx = gsap.context(() => {
      animateStaggerSection(
        gridRef.current.querySelectorAll('.product-card'),
        gridRef.current,
        { y: 18, stagger: 0.03, duration: 0.5 }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [loading, category, subcategory, sort, selectedBrands.length, selectedSize]);

  const hasActiveFilters = Boolean(
    category || subcategory || selectedBrands.length || selectedSize || search || maxPrice < 100000
  );

  return (
    <main className="slk-ref-page slk-collection-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>
              Explore
              <br />
              The <span className="accent">Collection</span>
            </h1>
            <p>Discover the latest in fashion, footwear, accessories and curated luxury labels.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85"
            alt="SLICKO Explore Collection"
          />
        </div>
      </section>

      <div className="slk-ref-container">
        <div className="slk-ref-chips-wrap">
          <div className="slk-ref-chips" role="tablist" aria-label="Category discovery">
            {EXPLORE_CHIPS.map(chip => (
              <button
                key={chip.label}
                type="button"
                role="tab"
                aria-selected={category === chip.value}
                className={`slk-ref-chip${category === chip.value ? ' active' : ''}`}
                onClick={() => {
                  setCategory(chip.value);
                  setSubcategory('');
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {availableSubcategories.length > 0 && (
            <div className="slk-ref-chips" style={{ marginTop: 10 }}>
              <button
                type="button"
                className={`slk-ref-chip${!subcategory ? ' active' : ''}`}
                onClick={() => setSubcategory('')}
              >
                All {category}
              </button>
              {availableSubcategories.map(item => (
                <button
                  key={item}
                  type="button"
                  className={`slk-ref-chip${subcategory === item ? ' active' : ''}`}
                  onClick={() => setSubcategory(subcategory === item ? '' : item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="slk-shop-layout">
          {mobileDrawerOpen && (
            <div className="slk-drawer-backdrop" onClick={() => setMobileDrawerOpen(false)} />
          )}

          <aside
            className={`slk-shop-sidebar${mobileDrawerOpen ? ' open' : ''}`}
            aria-label="Catalogue filters"
          >
            <div className="slk-filter-head">
              <h2>Filters</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button type="button" className="slk-filter-clear" onClick={clearAll}>
                  Clear All
                </button>
                <button
                  type="button"
                  className="slk-drawer-close"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className={`slk-filter-group slk-filter-accordion${categoryExpanded ? ' expanded' : ''}`}>
              <button type="button" className="slk-filter-group-title slk-filter-accordion-trigger" aria-expanded={categoryExpanded} onClick={() => setCategoryExpanded(v => !v)}>
                <span>Category</span><ChevronDown size={17} className="slk-filter-chevron" />
              </button>
              <div className="slk-filter-accordion-content" aria-hidden={!categoryExpanded}>
                <div className="slk-checkbox-list">
                  {categoryCounts.map(item => (
                    <label key={item.name} className="slk-checkbox-row">
                      <span className="slk-checkbox-left">
                        <input type="checkbox" checked={category === item.name}
                          onChange={() => { setCategory(prev => (prev === item.name ? '' : item.name)); setSubcategory(''); }} />
                        <span>{item.name}</span>
                      </span>
                      <span className="slk-checkbox-count">({item.count})</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className={`slk-filter-group slk-filter-accordion${brandExpanded ? ' expanded' : ''}`}>
              <button type="button" className="slk-filter-group-title slk-filter-accordion-trigger" aria-expanded={brandExpanded} onClick={() => setBrandExpanded(v => !v)}>
                <span>Brand</span><ChevronDown size={17} className="slk-filter-chevron" />
              </button>
              <div className="slk-filter-accordion-content" aria-hidden={!brandExpanded}>
                <div className="slk-filter-accordion-inner">
                <div className="slk-filter-search">
                  <Search size={13} />
                  <input
                    type="search"
                    placeholder="Search brands..."
                    value={brandQuery}
                    onChange={e => setBrandQuery(e.target.value)}
                  />
                </div>
                <div className="slk-checkbox-list">
                  {brandCounts.map(b => (
                    <label key={b.name} className="slk-checkbox-row">
                      <span className="slk-checkbox-left">
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(b.name)}
                          onChange={() => toggleBrand(b.name)}
                        />
                        <span>{b.name}</span>
                      </span>
                      <span className="slk-checkbox-count">({b.count})</span>
                    </label>
                  ))}
                </div>
                </div>
              </div>
            </div>

            <div className="slk-filter-group">
              <div className="slk-filter-group-title">
                <span>Price Range</span>
                <span style={{ color: 'var(--slicko-orange)', fontSize: 12 }}>
                  ₹{maxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min="500"
                max="100000"
                step="500"
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                className="slk-price-slider"
                aria-label="Maximum price"
              />
              <div className="slk-price-scale">
                <span>₹500</span>
                <span>₹1,00,000</span>
              </div>
            </div>

            <div className="slk-filter-group">
              <div className="slk-filter-group-title">Size</div>
              <div className="slk-size-pills">
                {SIZE_OPTIONS.map(sz => (
                  <button
                    key={sz}
                    type="button"
                    className={`slk-size-pill${selectedSize === sz ? ' active' : ''}`}
                    onClick={() => setSelectedSize(prev => (prev === sz ? '' : sz))}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section>
            <div className="slk-results-toolbar">
              <div className="slk-results-count">
                <button
                  type="button"
                  className="slk-mobile-filter-btn"
                  onClick={() => setMobileDrawerOpen(true)}
                >
                  <SlidersHorizontal size={14} /> Filters
                </button>
              </div>

              <div className="slk-results-right">
                <div className="slk-inline-search">
                  <Search size={14} />
                  <input
                    type="search"
                    placeholder="Search pieces..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    aria-label="Search collection"
                  />
                </div>
                <select
                  className="slk-sort-select"
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Sort By: Popularity</option>
                  <option value="discount">Biggest Savings</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {loading || error ? (
              <LoadingState loading={loading} error={error} />
            ) : filtered.length > 0 ? (
              <div className="slk-shop-grid" ref={gridRef}>
                {filtered.map(p => (
                  <ProductCard key={p.id} product={p} variant="studio" />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">S</div>
                <h2>No matching pieces found</h2>
                <p>Adjust your search query, category, brand, or price range to view styles.</p>
                {hasActiveFilters && (
                  <button type="button" className="btn btn-primary" onClick={clearAll}>
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
